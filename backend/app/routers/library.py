"""Smart Virtual Library PDF upload and summarization endpoints."""

from pathlib import Path
from typing import Optional

from fastapi import APIRouter, Depends, File, Form, Query, UploadFile, status
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.database import get_db
from app.models.note import Note
from app.models.user import User
from app.schemas.ai import NoteListResponse, NoteResponse
from app.schemas.library import PDFUploadResponse
from app.services.ai_integration import AIServiceAdapter, get_ai_service
from app.services.pdf_service import validate_and_extract_pdf

router = APIRouter(prefix="/library", tags=["Smart Virtual Library (PDF)"])


@router.post(
    "/upload",
    response_model=PDFUploadResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Upload a PDF, extract its text safely, summarize, and store as a note",
)
async def upload_pdf(
    file: UploadFile = File(..., description="Unlocked PDF document (.pdf)"),
    title: Optional[str] = Form(default=None, max_length=255),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    ai_service: AIServiceAdapter = Depends(get_ai_service),
) -> PDFUploadResponse:
    """Validate and extract PDF text in memory via PyMuPDF, then summarize & persist."""
    try:
        extraction = await validate_and_extract_pdf(file)
    finally:
        await file.close()

    resolved_title = (title or "").strip() or Path(extraction.filename).stem[:255] or "Uploaded PDF"

    ai_result = ai_service.summarize_notes(
        title=resolved_title,
        text=extraction.text,
    )

    note = Note(
        user_id=current_user.id,
        title=resolved_title,
        original_text=extraction.text,
        summary=ai_result.summary,
        source_filename=extraction.filename,
    )
    db.add(note)
    db.commit()
    db.refresh(note)

    return PDFUploadResponse(
        filename=extraction.filename,
        page_count=extraction.page_count,
        extracted_char_count=len(extraction.text),
        note=NoteResponse.model_validate(note),
        mode=ai_result.mode,
        is_placeholder=ai_result.is_placeholder,
        integration_note=ai_result.integration_note,
    )


@router.get(
    "/notes",
    response_model=NoteListResponse,
    summary="List notes created from uploaded PDF documents",
)
def list_library_notes(
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> NoteListResponse:
    """Return paginated notes that originated from PDF library uploads."""
    query = db.query(Note).filter(
        Note.user_id == current_user.id,
        Note.source_filename.isnot(None),
    )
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
