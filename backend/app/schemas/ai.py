"""Pydantic schemas for AI integration and chat history endpoints.

NOTE: These are placeholder backend contract schemas created because
MEMBER2_API_INTEGRATION.md and Member 3's AI service folder were not available
on this machine. Review and align them with Member 3's Pydantic schemas once
MEMBER2_API_INTEGRATION.md is shared, documenting any proposed changes first.
"""

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator


# --- AI Study Assistant ---


class StudyAssistantRequest(BaseModel):
    """Input payload for POST /api/ai/study-assistant."""

    question: str = Field(
        ...,
        min_length=2,
        max_length=4000,
        examples=["Explain Newton's second law with a simple example."],
    )
    context: Optional[str] = Field(
        default=None,
        max_length=10000,
        description="Optional extra study context to pass to Member 3's agent.",
    )
    subject: Optional[str] = Field(
        default=None,
        max_length=100,
        description="Optional academic subject (e.g. Physics, Biology).",
    )
    grade_level: str = Field(
        default="high school",
        min_length=2,
        max_length=50,
        description="Target explanation level.",
    )

    @field_validator("question")
    @classmethod
    def strip_question(cls, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise ValueError("Question must contain at least 2 non-space characters.")
        return cleaned


class StudyAssistantResponse(BaseModel):
    """Output payload for POST /api/ai/study-assistant."""

    chat_id: int
    question: str
    answer: str
    steps: List[str] = Field(default_factory=list)
    key_takeaway: Optional[str] = None
    mode: str
    is_placeholder: bool
    integration_note: Optional[str] = None
    created_at: datetime


class ChatHistoryItem(BaseModel):
    """Single stored chat history record."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    question: str
    answer: str
    created_at: datetime


class ChatHistoryResponse(BaseModel):
    """List response for GET /api/chat/history."""

    total: int
    items: List[ChatHistoryItem]


# --- Notes Summarization ---


class SummarizeNotesRequest(BaseModel):
    """Input payload for POST /api/ai/summarize-notes."""

    title: str = Field(
        ...,
        min_length=1,
        max_length=255,
        examples=["Physics Chapter 3 — Laws of Motion"],
    )
    text: str = Field(
        ...,
        min_length=20,
        max_length=50000,
        examples=["Newton's laws describe the relationship between force and motion..."],
    )

    @field_validator("title", "text")
    @classmethod
    def strip_required_text(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Field cannot be blank or whitespace only.")
        return cleaned


class NoteResponse(BaseModel):
    """Stored note record returned by notes, summarize, and library endpoints."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    title: str
    original_text: str
    summary: str
    source_filename: Optional[str] = None
    created_at: datetime


class SummarizeNotesResponse(BaseModel):
    """Output payload for POST /api/ai/summarize-notes."""

    note: NoteResponse
    key_concepts: List[str] = Field(default_factory=list)
    revision_notes: List[str] = Field(default_factory=list)
    mode: str
    is_placeholder: bool
    integration_note: Optional[str] = None


class NoteListResponse(BaseModel):
    """List response for notes endpoints."""

    total: int
    items: List[NoteResponse]


# --- Exam Practice & Evaluation ---


class ExamGenerateRequest(BaseModel):
    """Input payload for POST /api/ai/exam/generate."""

    topic: str = Field(
        ...,
        min_length=2,
        max_length=255,
        examples=["Data Structures — Binary Trees"],
    )
    num_questions: int = Field(default=5, ge=1, le=20)
    difficulty: str = Field(default="medium", pattern="^(easy|medium|hard)$")
    source_notes: Optional[str] = Field(default=None, max_length=20000)

    @field_validator("topic")
    @classmethod
    def strip_topic(cls, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise ValueError("Topic must contain at least 2 non-space characters.")
        return cleaned


class ExamQuestionPlaceholder(BaseModel):
    """MCQ item returned by Member 3's Exam Practice Agent."""

    question_id: str
    topic: str = ""
    question: str
    options: List[str]
    correct_option_index: int = Field(default=0, ge=0, le=3)
    explanation: str = ""


class ExamGenerateResponse(BaseModel):
    """Output payload for POST /api/ai/exam/generate."""

    topic: str
    difficulty: str
    num_questions: int
    questions: List[ExamQuestionPlaceholder]
    mode: str
    is_placeholder: bool
    integration_note: Optional[str] = None


class ExamSubmittedAnswer(BaseModel):
    """Single answer submitted by the learner for evaluation."""

    question_id: str = Field(..., min_length=1, max_length=100)
    question: Optional[str] = Field(default=None, max_length=2000)
    selected_option_index: Optional[int] = Field(default=None, ge=0, le=3)
    selected_option: Optional[str] = Field(default=None, min_length=1, max_length=500)


class ExamEvaluateRequest(BaseModel):
    """Input payload for POST /api/ai/exam/evaluate."""

    topic: str = Field(..., min_length=2, max_length=255)
    questions: List[ExamQuestionPlaceholder] = Field(default_factory=list)
    answers: List[ExamSubmittedAnswer] = Field(..., min_length=1, max_length=50)

    @field_validator("topic")
    @classmethod
    def strip_topic(cls, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise ValueError("Topic must contain at least 2 non-space characters.")
        return cleaned


class QuizAttemptResponse(BaseModel):
    """Stored quiz attempt record."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    topic: str
    total_questions: int
    correct_answers: int
    score: float
    created_at: datetime


class ExamEvaluateResponse(BaseModel):
    """Output payload for POST /api/ai/exam/evaluate."""

    attempt: QuizAttemptResponse
    feedback: str
    weak_topics: List[str] = Field(default_factory=list)
    study_recommendation: Optional[str] = None
    mode: str
    is_placeholder: bool
    integration_note: Optional[str] = None


class QuizAttemptListResponse(BaseModel):
    """List response for GET /api/exams/attempts."""

    total: int
    items: List[QuizAttemptResponse]
