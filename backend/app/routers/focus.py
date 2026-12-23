"""FocusGuard study session tracking endpoints."""

from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import APIRouter, Body, Depends, HTTPException, Query, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.database import get_db
from app.models.focus import StudySession
from app.models.user import User
from app.schemas.focus import (
    StudySessionCreateRequest,
    StudySessionEndRequest,
    StudySessionListResponse,
    StudySessionResponse,
)

router = APIRouter(prefix="/focus", tags=["FocusGuard"])


def _ensure_utc(dt: datetime) -> datetime:
    """Normalize naive datetimes read from SQLite into timezone-aware UTC datetimes."""
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


@router.post(
    "/sessions/start",
    response_model=StudySessionResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Start a new FocusGuard study session",
)
def start_study_session(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> StudySessionResponse:
    """Create and persist an active study session for the authenticated user."""
    now = datetime.now(timezone.utc)
    session = StudySession(
        user_id=current_user.id,
        duration=0,
        session_date=now,
        started_at=now,
        ended_at=None,
        status="active",
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return StudySessionResponse.model_validate(session)


@router.post(
    "/sessions/{session_id}/end",
    response_model=StudySessionResponse,
    summary="End an active FocusGuard study session and save its duration",
)
def end_study_session(
    session_id: int,
    payload: Optional[StudySessionEndRequest] = Body(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> StudySessionResponse:
    """Complete an active session and store elapsed duration (or validated override)."""
    session = (
        db.query(StudySession)
        .filter(
            StudySession.id == session_id,
            StudySession.user_id == current_user.id,
        )
        .first()
    )
    if session is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Study session not found.",
        )
    if session.status == "completed":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This study session has already ended.",
        )

    now = datetime.now(timezone.utc)
    started_at = _ensure_utc(session.started_at)

    if payload is not None and payload.duration is not None:
        duration_seconds = payload.duration
    else:
        duration_seconds = max(0, int((now - started_at).total_seconds()))

    session.ended_at = now
    session.duration = duration_seconds
    session.status = "completed"
    db.commit()
    db.refresh(session)
    return StudySessionResponse.model_validate(session)


@router.post(
    "/sessions",
    response_model=StudySessionResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Save a completed study session duration directly",
)
def create_study_session(
    payload: StudySessionCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> StudySessionResponse:
    """Record a completed FocusGuard study session with an explicit duration in seconds."""
    session_date = (
        _ensure_utc(payload.session_date)
        if payload.session_date is not None
        else datetime.now(timezone.utc)
    )
    started_at = session_date - timedelta(seconds=payload.duration)

    session = StudySession(
        user_id=current_user.id,
        duration=payload.duration,
        session_date=session_date,
        started_at=started_at,
        ended_at=session_date,
        status="completed",
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return StudySessionResponse.model_validate(session)


@router.get(
    "/sessions",
    response_model=StudySessionListResponse,
    summary="Retrieve FocusGuard study-session history for the current user",
)
def list_study_sessions(
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> StudySessionListResponse:
    """Return paginated study sessions and aggregate focus statistics."""
    base_query = db.query(StudySession).filter(StudySession.user_id == current_user.id)
    total_sessions = base_query.count()
    completed_sessions = base_query.filter(StudySession.status == "completed").count()
    total_duration = (
        db.query(func.coalesce(func.sum(StudySession.duration), 0))
        .filter(
            StudySession.user_id == current_user.id,
            StudySession.status == "completed",
        )
        .scalar()
        or 0
    )

    items = (
        base_query.order_by(StudySession.session_date.desc(), StudySession.id.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )

    return StudySessionListResponse(
        total_sessions=total_sessions,
        completed_sessions=completed_sessions,
        total_duration_seconds=int(total_duration),
        items=[StudySessionResponse.model_validate(item) for item in items],
    )
