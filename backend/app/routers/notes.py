"""Notes summarization AI endpoint and saved notes CRUD routes."""

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.database import get_db
from app.models.note import Note
from app.models.user import User
from app.schemas.ai import (
    NoteListResponse,
    NoteResponse,
    SummarizeNotesRequest,
    SummarizeNotesResponse,
)
from app.services.ai_integration import AIServiceAdapter, get_ai_service

router = APIRouter(tags=["Notes & Summarization"])


@router.post(
    "/ai/summarize-notes",
    response_model=SummarizeNotesResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Summarize study notes and save them to the database",
)
def summarize_notes(
    payload: SummarizeNotesRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    ai_service: AIServiceAdapter = Depends(get_ai_service),
) -> SummarizeNotesResponse:
    """Forward notes text to Member 3's Notes Summarization Agent and persist the note."""
    ai_result = ai_service.summarize_notes(title=payload.title, text=payload.text)

    note = Note(
        user_id=current_user.id,
        title=payload.title,
        original_text=payload.text,
        summary=ai_result.summary,
    )
    db.add(note)
    db.commit()
    db.refresh(note)

    return SummarizeNotesResponse(
        note=NoteResponse.model_validate(note),
        key_concepts=ai_result.key_concepts,
        revision_notes=ai_result.revision_notes,
        mode=ai_result.mode,
        is_placeholder=ai_result.is_placeholder,
        integration_note=ai_result.integration_note,
    )


@router.get(
    "/notes",
    response_model=NoteListResponse,
    summary="List saved notes for the current user",
)
def list_notes(
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> NoteListResponse:
    """Return paginated notes owned by the authenticated user."""
    query = db.query(Note).filter(Note.user_id == current_user.id)
    total = query.count()
    items = (
        query.order_by(Note.created_at.desc(), Note.id.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )
    return NoteListResponse(
        total=total,
        items=[NoteResponse.model_validate(item) for item in items],
    )


@router.get(
    "/notes/{note_id}",
    response_model=NoteResponse,
    summary="Get a single saved note owned by the current user",
)
def get_note(
    note_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> NoteResponse:
    """Fetch a single note owned by the authenticated user."""
    note = (
        db.query(Note)
        .filter(Note.id == note_id, Note.user_id == current_user.id)
        .first()
    )
    if note is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Note not found.",
        )
    return NoteResponse.model_validate(note)


@router.delete(
    "/notes/{note_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a saved note owned by the current user",
)
def delete_note(
    note_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Response:
    """Delete a note belonging to the authenticated user."""
    note = (
        db.query(Note)
        .filter(Note.id == note_id, Note.user_id == current_user.id)
        .first()
    )
    if note is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Note not found.",
        )
    db.delete(note)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
