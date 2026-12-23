"""Tests for Feature 1: AI Study Assistant (no API key required)."""

import pytest
from pydantic import ValidationError

from ai_service.agents.study_assistant import StudyAssistantAgent
from ai_service.config import AIConfig
from ai_service.llm_client import GeminiClient
from ai_service.schemas import StudyQuestionRequest


def test_study_assistant_mock_response() -> None:
    client = GeminiClient(config=AIConfig(gemini_api_key="", use_mock_ai=True))
    agent = StudyAssistantAgent(client)

    request = StudyQuestionRequest(
        question="Why does ice float on water?",
        subject="Physics",
        grade_level="high school",
    )
    response = agent.answer_question(request)

    assert response.is_mock is True
    assert response.question == "Why does ice float on water?"
    assert "MOCK MODE" in response.simple_explanation
    assert len(response.step_by_step_answer) >= 1
    assert response.key_takeaway.strip() != ""


@pytest.mark.parametrize("bad_question", ["", "   ", "ab"])
def test_study_question_validation_rejects_invalid_input(bad_question: str) -> None:
    with pytest.raises(ValidationError):
        StudyQuestionRequest(question=bad_question)
