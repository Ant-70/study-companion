"""Tests for Feature 2: Notes Summarization Agent (no API key required)."""

import pytest
from pydantic import ValidationError

from ai_service.agents.notes_summarizer import NotesSummarizerAgent
from ai_service.config import AIConfig
from ai_service.llm_client import GeminiClient
from ai_service.schemas import NotesSummaryRequest


def test_notes_summarizer_mock_response() -> None:
    client = GeminiClient(config=AIConfig(gemini_api_key="", use_mock_ai=True))
    agent = NotesSummarizerAgent(client)

    request = NotesSummaryRequest(
        pdf_text=(
            "Photosynthesis is the process by which green plants convert sunlight, "
            "water, and carbon dioxide into glucose and oxygen."
        ),
        topic_hint="Biology - Photosynthesis",
    )
    response = agent.summarize_notes(request)

    assert response.is_mock is True
    assert "MOCK MODE" in response.summary
    assert len(response.key_concepts) >= 1
    assert len(response.revision_notes) >= 1


@pytest.mark.parametrize("bad_text", ["", "   ", "Too short"])
def test_notes_summary_validation_rejects_short_or_empty_text(bad_text: str) -> None:
    with pytest.raises(ValidationError):
        NotesSummaryRequest(pdf_text=bad_text)
