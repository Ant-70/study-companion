"""Feature 2: Notes Summarization Agent."""

from __future__ import annotations

from ai_service.llm_client import GeminiClient
from ai_service.schemas import NotesSummaryRequest, NotesSummaryResponse

_SYSTEM_INSTRUCTION = (
    "You are EduSphere AI's Notes Summarization Agent. Given raw extracted text from "
    "a student's PDF notes, produce a clear summary, a list of key concepts, and "
    "concise bullet-point revision notes for exam preparation."
)


class NotesSummarizerAgent:
    """Turns extracted PDF text into summaries, key concepts, and revision notes."""

    def __init__(self, client: GeminiClient) -> None:
        self._client = client

    def summarize_notes(self, request: NotesSummaryRequest) -> NotesSummaryResponse:
        """Generate a summary, key concepts, and revision notes from PDF text."""
        topic_line = f"Topic Hint: {request.topic_hint}\n" if request.topic_hint else ""
        prompt = (
            f"{topic_line}"
            "Extracted PDF Text:\n"
            f"\"\"\"\n{request.pdf_text}\n\"\"\"\n\n"
            "Generate:\n"
            "1. A concise summary of the notes.\n"
            "2. A list of the most important key concepts.\n"
            "3. Short, high-yield revision notes for quick review."
        )

        return self._client.generate_structured(
            prompt=prompt,
            response_schema=NotesSummaryResponse,
            system_instruction=_SYSTEM_INSTRUCTION,
            mock_factory=lambda: self._build_mock_response(request),
        )

    @staticmethod
    def _build_mock_response(request: NotesSummaryRequest) -> NotesSummaryResponse:
        preview = " ".join(request.pdf_text.split()[:18])
        topic_prefix = f"{request.topic_hint}: " if request.topic_hint else ""
        return NotesSummaryResponse(
            summary=(
                f"[MOCK MODE] {topic_prefix}Simulated summary of the provided PDF text "
                f"({len(request.pdf_text)} characters). Excerpt: '{preview}...'"
            ),
            key_concepts=[
                "[MOCK MODE] Core definitions mentioned in the uploaded notes",
                "[MOCK MODE] Main relationships and cause-and-effect ideas",
                "[MOCK MODE] Important formulas, terms, or examples",
            ],
            revision_notes=[
                "[MOCK MODE] Review the main definitions before memorizing details.",
                "[MOCK MODE] Practice explaining the key concepts in your own words.",
                "[MOCK MODE] Test yourself using short recall questions on this section.",
            ],
            is_mock=True,
        )
