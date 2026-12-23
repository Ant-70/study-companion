"""Pydantic schemas for Smart Virtual Library PDF upload endpoints."""

from typing import Optional

from pydantic import BaseModel

from app.schemas.ai import NoteResponse


class PDFUploadResponse(BaseModel):
    """Response returned after extracting a PDF and passing text to the AI summarizer."""

    filename: str
    page_count: int
    extracted_char_count: int
    note: NoteResponse
    mode: str
    is_placeholder: bool
    integration_note: Optional[str] = None
