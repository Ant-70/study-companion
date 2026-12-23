"""High-level facade for integrating EduSphere AI into FastAPI or CLI scripts."""

from __future__ import annotations

from ai_service.agents import (
    ExamPracticeAgent,
    NotesSummarizerAgent,
    StudyAssistantAgent,
)
from ai_service.config import AIConfig
from ai_service.llm_client import GeminiClient
from ai_service.schemas import (
    MCQGenerationRequest,
    MCQGenerationResponse,
    NotesSummaryRequest,
    NotesSummaryResponse,
    QuizEvaluationRequest,
    QuizEvaluationResponse,
    StudyAnswerResponse,
    StudyQuestionRequest,
)


class EduSphereAIService:
    """Single entry point exposing all three Member 3 AI features."""

    def __init__(self, config: AIConfig | None = None) -> None:
        self.client = GeminiClient(config=config)
        self.study_assistant = StudyAssistantAgent(self.client)
        self.notes_summarizer = NotesSummarizerAgent(self.client)
        self.exam_practice = ExamPracticeAgent(self.client)

    @property
    def is_mock_mode(self) -> bool:
        """Return True if the service is running in mock mode."""
        return self.client.is_mock_mode

    def ask_study_assistant(
        self, request: StudyQuestionRequest
    ) -> StudyAnswerResponse:
        """Answer a student question in simple language with steps."""
        return self.study_assistant.answer_question(request)

    def summarize_notes(
        self, request: NotesSummaryRequest
    ) -> NotesSummaryResponse:
        """Summarize extracted PDF text into key concepts and revision notes."""
        return self.notes_summarizer.summarize_notes(request)

    def generate_exam_mcqs(
        self, request: MCQGenerationRequest
    ) -> MCQGenerationResponse:
        """Generate multiple-choice practice questions."""
        return self.exam_practice.generate_mcqs(request)

    def evaluate_exam_answers(
        self, request: QuizEvaluationRequest
    ) -> QuizEvaluationResponse:
        """Evaluate submitted MCQ answers and identify weak topics."""
        return self.exam_practice.evaluate_quiz(request)
