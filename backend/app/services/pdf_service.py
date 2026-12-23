"""Safe PDF validation and text extraction service using PyMuPDF.

Uploaded files are read into memory, validated strictly, and never written to
disk or executed.
"""

from dataclasses import dataclass
from pathlib import Path
import re

from fastapi import UploadFile, status
import pymupdf

from app.core.config import settings
from app.core.exceptions import PDFProcessingError

ALLOWED_MIME_TYPES = {
    "application/pdf",
    "application/x-pdf",
    "application/octet-stream",
}
PDF_MAGIC_BYTES = b"%PDF-"


@dataclass(frozen=True)
class PDFExtractionResult:
    """Extracted text and metadata from a validated PDF upload."""

    filename: str
    page_count: int
    text: str


def _sanitize_filename(filename: str | None) -> str:
    """Strip any directory components from an uploaded filename."""
    if not filename:
        raise PDFProcessingError("Missing filename for uploaded file.")
    cleaned = Path(filename.replace("\\", "/")).name.strip()
    if not cleaned:
        raise PDFProcessingError("Invalid filename for uploaded file.")
    return cleaned[:255]


def _clean_extracted_text(raw_text: str) -> str:
    """Normalize whitespace and strip null bytes from extracted PDF text."""
    text = raw_text.replace("\x00", "")
    text = re.sub(r"[ \t]+\n", "\n", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


async def validate_and_extract_pdf(upload: UploadFile) -> PDFExtractionResult:
    """Validate an uploaded PDF file and extract its text content in memory."""
    filename = _sanitize_filename(upload.filename)

    # 1. Validate extension
    if Path(filename).suffix.lower() != ".pdf":
        raise PDFProcessingError(
            "Invalid file type. Only .pdf files are accepted.",
            status_code=status.HTTP_400_BAD_REQUEST,
        )

    # 2. Validate MIME type
    content_type = (upload.content_type or "").split(";")[0].strip().lower()
    if content_type and content_type not in ALLOWED_MIME_TYPES:
        raise PDFProcessingError(
            f"Unsupported content type '{content_type}'. Please upload a valid PDF file.",
            status_code=status.HTTP_400_BAD_REQUEST,
        )

    # 3. Read bytes with size guard (+1 byte to detect oversize without loading huge payloads)
    max_bytes = settings.max_pdf_size_bytes
    content = await upload.read(max_bytes + 1)

    if not content:
        raise PDFProcessingError(
            "Uploaded PDF file is empty.",
            status_code=status.HTTP_400_BAD_REQUEST,
        )

    if len(content) > max_bytes:
        raise PDFProcessingError(
            f"PDF file exceeds the maximum allowed size of {settings.max_pdf_size_mb} MB.",
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
        )

    # 4. Validate PDF magic header bytes (do not trust extension/MIME alone)
    if not content.startswith(PDF_MAGIC_BYTES):
        raise PDFProcessingError(
            "File content is not a valid PDF document.",
            status_code=status.HTTP_400_BAD_REQUEST,
        )

    # 5. Open and extract text safely with PyMuPDF
    try:
        document = pymupdf.open(stream=content, filetype="pdf")
    except Exception as exc:
        raise PDFProcessingError(
            "Could not read the uploaded PDF file. It may be corrupted or unreadable.",
            status_code=status.HTTP_400_BAD_REQUEST,
        ) from exc

    try:
        if document.is_encrypted or document.needs_pass:
            raise PDFProcessingError(
                "Password-protected or encrypted PDFs are not supported. "
                "Please upload an unlocked PDF.",
                status_code=status.HTTP_400_BAD_REQUEST,
            )

        page_count = document.page_count
        if page_count <= 0:
            raise PDFProcessingError(
                "The uploaded PDF contains no readable pages.",
                status_code=status.HTTP_400_BAD_REQUEST,
            )

        if page_count > settings.max_pdf_pages:
            raise PDFProcessingError(
                f"PDF has {page_count} pages, which exceeds the maximum limit "
                f"of {settings.max_pdf_pages} pages.",
                status_code=status.HTTP_400_BAD_REQUEST,
            )

        pages_text: list[str] = []
        for page in document:
            page_text = page.get_text("text")
            if page_text and page_text.strip():
                pages_text.append(page_text)

        combined_text = _clean_extracted_text("\n\n".join(pages_text))
        if not combined_text:
            raise PDFProcessingError(
                "No selectable text could be extracted from this PDF. "
                "Scanned or image-only PDFs require OCR before summarization.",
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            )

        return PDFExtractionResult(
            filename=filename,
            page_count=page_count,
            text=combined_text,
        )
    finally:
        document.close()
