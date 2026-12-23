"""Pydantic request and response schemas for all EduSphere AI agents."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field, field_validator


def _require_non_empty(value: str, field_name: str) -> str:
    """Strip whitespace and ensure a string field is not empty."""
    cleaned = value.strip()
    if not cleaned:
        raise ValueError(f"{field_name} cannot be empty or whitespace.")
    return cleaned


# ---------------------------------------------------------------------------
# Feature 1: AI Study Assistant
# ---------------------------------------------------------------------------


class StudyQuestionRequest(BaseModel):
    """Input payload for asking the AI Study Assistant a question."""

    question: str = Field(..., min_length=3, max_length=2000)
    subject: str | None = Field(default=None, max_length=100)
    grade_level: str = Field(default="high school", min_length=2, max_length=50)

    @field_validator("question")
    @classmethod
    def validate_question(cls, value: str) -> str:
        return _require_non_empty(value, "question")

    @field_validator("grade_level")
    @classmethod
    def validate_grade_level(cls, value: str) -> str:
        return _require_non_empty(value, "grade_level")

    @field_validator("subject")
    @classmethod
    def validate_subject(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None


class StudyAnswerResponse(BaseModel):
    """Structured explanation returned by the AI Study Assistant."""

    question: str
    simple_explanation: str
    step_by_step_answer: list[str] = Field(..., min_length=1)
    key_takeaway: str
    is_mock: bool = False


# ---------------------------------------------------------------------------
# Feature 2: Notes Summarization Agent
# ---------------------------------------------------------------------------


class NotesSummaryRequest(BaseModel):
    """Input payload containing extracted PDF text to summarize."""

    pdf_text: str = Field(..., min_length=20, max_length=50000)
    topic_hint: str | None = Field(default=None, max_length=120)

    @field_validator("pdf_text")
    @classmethod
    def validate_pdf_text(cls, value: str) -> str:
        cleaned = _require_non_empty(value, "pdf_text")
        if len(cleaned) < 20:
            raise ValueError("pdf_text must contain at least 20 non-whitespace characters.")
        return cleaned

    @field_validator("topic_hint")
    @classmethod
    def validate_topic_hint(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None


class NotesSummaryResponse(BaseModel):
    """Structured study notes generated from extracted PDF text."""

    summary: str
    key_concepts: list[str] = Field(..., min_length=1)
    revision_notes: list[str] = Field(..., min_length=1)
    is_mock: bool = False


# ---------------------------------------------------------------------------
# Feature 3: Exam Practice Agent
# ---------------------------------------------------------------------------


class MCQGenerationRequest(BaseModel):
    """Input payload to generate multiple-choice practice questions."""

    topic: str = Field(..., min_length=2, max_length=150)
    num_questions: int = Field(default=3, ge=1, le=20)
    difficulty: Literal["easy", "medium", "hard"] = "medium"
    source_notes: str | None = Field(default=None, max_length=20000)

    @field_validator("topic")
    @classmethod
    def validate_topic(cls, value: str) -> str:
        return _require_non_empty(value, "topic")

    @field_validator("source_notes")
    @classmethod
    def validate_source_notes(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None


class MCQQuestion(BaseModel):
    """A single multiple-choice question with four options and an explanation."""

    question_id: str
    topic: str
    question: str
    options: list[str] = Field(..., min_length=4, max_length=4)
    correct_option_index: int = Field(..., ge=0, le=3)
    explanation: str


class MCQGenerationResponse(BaseModel):
    """Generated set of practice MCQs."""

    topic: str
    difficulty: Literal["easy", "medium", "hard"]
    questions: list[MCQQuestion] = Field(..., min_length=1)
    is_mock: bool = False


class SubmittedAnswer(BaseModel):
    """A student's selected option (0-3) for a specific question."""

    question_id: str
    selected_option_index: int = Field(..., ge=0, le=3)

    @field_validator("question_id")
    @classmethod
    def validate_question_id(cls, value: str) -> str:
        return _require_non_empty(value, "question_id")


class QuizEvaluationRequest(BaseModel):
    """Input payload for evaluating submitted MCQ answers."""

    questions: list[MCQQuestion] = Field(..., min_length=1)
    submitted_answers: list[SubmittedAnswer] = Field(..., min_length=1)


class QuestionEvaluation(BaseModel):
    """Evaluation result for an individual MCQ."""

    question_id: str
    topic: str
    is_correct: bool
    selected_option_index: int
    correct_option_index: int
    explanation: str


class QuizEvaluationResponse(BaseModel):
    """Overall quiz score, per-question feedback, and weak topic diagnosis."""

    total_questions: int
    correct_count: int
    score_percentage: float
    weak_topics: list[str]
    topic_breakdown: dict[str, dict[str, int]]
    results: list[QuestionEvaluation]
    study_recommendation: str
    is_mock: bool = False
