"""Pydantic schemas for FocusGuard study session endpoints."""

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, Field


class StudySessionCreateRequest(BaseModel):
    """Input payload for saving a completed study session directly."""

    duration: int = Field(
        ...,
        ge=1,
        le=86400,
        description="Completed study duration in seconds (max 24 hours).",
        examples=[1500],
    )
    session_date: Optional[datetime] = Field(
        default=None,
        description="Optional ISO timestamp for when the session occurred.",
    )


class StudySessionEndRequest(BaseModel):
    """Optional override payload when ending an active study session."""

    duration: Optional[int] = Field(
        default=None,
        ge=0,
        le=86400,
        description=(
            "Optional client-reported duration in seconds. "
            "If omitted, the backend calculates elapsed time automatically."
        ),
    )


class StudySessionResponse(BaseModel):
    """Single FocusGuard study session record."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    duration: int
    session_date: datetime
    started_at: datetime
    ended_at: Optional[datetime] = None
    status: str


class StudySessionListResponse(BaseModel):
    """Study session history with basic summary metrics."""

    total_sessions: int
    completed_sessions: int
    total_duration_seconds: int
    items: List[StudySessionResponse]
