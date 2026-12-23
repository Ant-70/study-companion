"""Integration adapter connecting Member 2's FastAPI backend to Member 3's AI Service."""

from __future__ import annotations

from dataclasses import dataclass, field
from pathlib import Path
import sys
from typing import Any, Dict, List, Optional

from fastapi import HTTPException, status

from app.core.config import settings
from app.core.exceptions import AIServiceNotConnectedError

INTEGRATION_NOTE = (
    "Placeholder response: AI_INTEGRATION_MODE is set to 'placeholder'. "
    "Set AI_INTEGRATION_MODE=external to use Member 3's EduSphereAIService."
)


def _ensure_ai_service_importable() -> None:
    """Ensure the unified project root containing `ai_service` is on sys.path."""
    candidate_paths: List[Path] = []
    if settings.ai_service_path.strip():
        candidate_paths.append(Path(settings.ai_service_path.strip()).resolve())
    # backend/app/services/ai_integration.py -> parents[3] is EduSphere-AI-MERGED/
    candidate_paths.append(Path(__file__).resolve().parents[3])

    for path in candidate_paths:
        if (path / "ai_service").is_dir() and str(path) not in sys.path:
            sys.path.insert(0, str(path))


_ensure_ai_service_importable()

try:
    from ai_service import AIConfig, AIServiceError, EduSphereAIService
    from ai_service.schemas import (
        MCQGenerationRequest,
        MCQQuestion,
        NotesSummaryRequest,
        QuizEvaluationRequest,
        StudyQuestionRequest,
        SubmittedAnswer,
    )

    _AI_SERVICE_AVAILABLE = True
except ImportError:
    _AI_SERVICE_AVAILABLE = False
    AIConfig = None  # type: ignore[assignment,misc]
    AIServiceError = Exception  # type: ignore[assignment,misc]
    EduSphereAIService = None  # type: ignore[assignment,misc]


@dataclass(frozen=True)
class StudyAssistantResult:
    answer: str
    mode: str
    is_placeholder: bool
    steps: List[str] = field(default_factory=list)
    key_takeaway: Optional[str] = None
    integration_note: Optional[str] = None


@dataclass(frozen=True)
class SummarizeNotesResult:
    summary: str
    mode: str
    is_placeholder: bool
    key_concepts: List[str] = field(default_factory=list)
    revision_notes: List[str] = field(default_factory=list)
    integration_note: Optional[str] = None


@dataclass(frozen=True)
class ExamGenerateResult:
    questions: List[Dict[str, Any]]
    mode: str
    is_placeholder: bool
    integration_note: Optional[str] = None


@dataclass(frozen=True)
class ExamEvaluateResult:
    total_questions: int
    correct_answers: int
    score: float
    feedback: str
    mode: str
    is_placeholder: bool
    weak_topics: List[str] = field(default_factory=list)
    study_recommendation: Optional[str] = None
    integration_note: Optional[str] = None


def _resolve_option_index(answer_dict: Dict[str, Any]) -> int:
    """Convert selected_option_index or letter/string option ('A'-'D', '0'-'3') to 0..3."""
    raw_idx = answer_dict.get("selected_option_index")
    if raw_idx is not None:
        return int(raw_idx)

    raw_opt = (answer_dict.get("selected_option") or "").strip().upper()
    letter_map = {"A": 0, "B": 1, "C": 2, "D": 3}
    if raw_opt in letter_map:
        return letter_map[raw_opt]
    if raw_opt.isdigit() and 0 <= int(raw_opt) <= 3:
        return int(raw_opt)

    raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail=(
            f"Invalid answer for question '{answer_dict.get('question_id')}': "
            "provide 'selected_option_index' (0-3) or 'selected_option' ('A'-'D')."
        ),
    )


class AIServiceAdapter:
    """Adapter boundary between Member 2's FastAPI backend and Member 3's AI service."""

    def __init__(self, mode: Optional[str] = None) -> None:
        self.mode = (mode or settings.ai_integration_mode).strip().lower()
        self._service: Any = None
        if self.mode == "external" and _AI_SERVICE_AVAILABLE and EduSphereAIService is not None:
            if settings.gemini_api_key.strip():
                config = AIConfig(gemini_api_key=settings.gemini_api_key.strip())
                self._service = EduSphereAIService(config=config)
            else:
                self._service = EduSphereAIService()

    def _require_connected_service(self, agent_name: str) -> Any:
        if self._service is None:
            raise AIServiceNotConnectedError(
                f"{agent_name} could not load Member 3's ai_service package."
            )
        return self._service

    def ask_study_assistant(
        self,
        question: str,
        context: Optional[str] = None,
        subject: Optional[str] = None,
        grade_level: str = "high school",
    ) -> StudyAssistantResult:
        """Forward a question to Member 3's AI Study Assistant."""
        if self.mode == "external":
            service = self._require_connected_service("AI Study Assistant")
            full_question = f"{question}\n\nContext: {context}" if context else question
            try:
                res = service.ask_study_assistant(
                    StudyQuestionRequest(
                        question=full_question[:2000],
                        subject=subject,
                        grade_level=grade_level,
                    )
                )
            except AIServiceError as exc:
                raise HTTPException(status_code=502, detail=str(exc)) from exc

            steps_text = "\n".join(f"- {step}" for step in res.step_by_step_answer)
            formatted_answer = (
                f"{res.simple_explanation}\n\n"
                f"Step-by-step:\n{steps_text}\n\n"
                f"Key takeaway: {res.key_takeaway}"
            )
            return StudyAssistantResult(
                answer=formatted_answer,
                steps=res.step_by_step_answer,
                key_takeaway=res.key_takeaway,
                mode="ai_service_mock" if res.is_mock else "ai_service_live",
                is_placeholder=False,
            )

        return StudyAssistantResult(
            answer=(
                "[PLACEHOLDER RESPONSE — AI Study Assistant not connected yet] "
                f"Received question ({len(question)} chars). "
                "Set AI_INTEGRATION_MODE=external to use Member 3's AI Study Assistant."
            ),
            mode="placeholder_stub",
            is_placeholder=True,
            integration_note=INTEGRATION_NOTE,
        )

    def summarize_notes(self, title: str, text: str) -> SummarizeNotesResult:
        """Forward study notes or extracted PDF text to Member 3's Notes Summarization Agent."""
        if self.mode == "external":
            service = self._require_connected_service("Notes Summarization Agent")
            if len(text.strip()) < 20:
                raise HTTPException(
                    status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                    detail="Notes text must contain at least 20 non-whitespace characters.",
                )
            try:
                res = service.summarize_notes(
                    NotesSummaryRequest(pdf_text=text, topic_hint=title)
                )
            except AIServiceError as exc:
                raise HTTPException(status_code=502, detail=str(exc)) from exc

            concepts_text = "\n".join(f"- {c}" for c in res.key_concepts)
            revision_text = "\n".join(f"- {r}" for r in res.revision_notes)
            formatted_summary = (
                f"{res.summary}\n\n"
                f"Key Concepts:\n{concepts_text}\n\n"
                f"Revision Notes:\n{revision_text}"
            )
            return SummarizeNotesResult(
                summary=formatted_summary,
                key_concepts=res.key_concepts,
                revision_notes=res.revision_notes,
                mode="ai_service_mock" if res.is_mock else "ai_service_live",
                is_placeholder=False,
            )

        return SummarizeNotesResult(
            summary=(
                "[PLACEHOLDER SUMMARY — Notes Summarization Agent not connected yet] "
                f"Received '{title}' ({len(text)} chars). "
                "Set AI_INTEGRATION_MODE=external to use Member 3's Notes Summarization Agent."
            ),
            mode="placeholder_stub",
            is_placeholder=True,
            integration_note=INTEGRATION_NOTE,
        )

    def generate_exam(
        self,
        topic: str,
        num_questions: int = 5,
        difficulty: str = "medium",
        source_notes: Optional[str] = None,
    ) -> ExamGenerateResult:
        """Forward MCQ generation parameters to Member 3's Exam Practice Agent."""
        if self.mode == "external":
            service = self._require_connected_service("Exam Practice Agent (generate)")
            try:
                res = service.generate_exam_mcqs(
                    MCQGenerationRequest(
                        topic=topic,
                        num_questions=num_questions,
                        difficulty=difficulty,  # type: ignore[arg-type]
                        source_notes=source_notes,
                    )
                )
            except AIServiceError as exc:
                raise HTTPException(status_code=502, detail=str(exc)) from exc

            return ExamGenerateResult(
                questions=[q.model_dump() for q in res.questions],
                mode="ai_service_mock" if res.is_mock else "ai_service_live",
                is_placeholder=False,
            )

        return ExamGenerateResult(
            questions=[],
            mode="placeholder_stub",
            is_placeholder=True,
            integration_note=INTEGRATION_NOTE,
        )

    def evaluate_exam(
        self,
        topic: str,
        answers: List[Dict[str, Any]],
        questions: Optional[List[Dict[str, Any]]] = None,
    ) -> ExamEvaluateResult:
        """Forward submitted exam answers to Member 3's Exam Practice Agent for evaluation."""
        if self.mode == "external":
            service = self._require_connected_service("Exam Practice Agent (evaluate)")
            if not questions:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Evaluating an exam requires the 'questions' list from /api/ai/exam/generate.",
                )

            mcq_questions = [MCQQuestion(**q) for q in questions]
            submitted = [
                SubmittedAnswer(
                    question_id=ans["question_id"],
                    selected_option_index=_resolve_option_index(ans),
                )
                for ans in answers
            ]
            try:
                res = service.evaluate_exam_answers(
                    QuizEvaluationRequest(
                        questions=mcq_questions,
                        submitted_answers=submitted,
                    )
                )
            except ValueError as exc:
                raise HTTPException(status_code=400, detail=str(exc)) from exc

            return ExamEvaluateResult(
                total_questions=res.total_questions,
                correct_answers=res.correct_count,
                score=res.score_percentage,
                feedback=res.study_recommendation,
                weak_topics=res.weak_topics,
                study_recommendation=res.study_recommendation,
                mode="ai_service_deterministic",
                is_placeholder=False,
            )

        total_questions = len(answers)
        return ExamEvaluateResult(
            total_questions=total_questions,
            correct_answers=0,
            score=0.0,
            feedback=(
                "[PLACEHOLDER EVALUATION — Exam Practice Agent not connected yet] "
                f"Recorded {total_questions} submitted answer(s) for topic '{topic}'."
            ),
            mode="placeholder_stub",
            is_placeholder=True,
            integration_note=INTEGRATION_NOTE,
        )


def get_ai_service() -> AIServiceAdapter:
    """FastAPI dependency returning the configured AI service adapter."""
    return AIServiceAdapter()
