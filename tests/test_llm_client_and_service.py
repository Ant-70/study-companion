"""Tests for AIConfig, GeminiClient error handling, and EduSphereAIService."""

from unittest.mock import MagicMock

import pytest

from ai_service.config import AIConfig
from ai_service.llm_client import AIServiceError, GeminiClient
from ai_service.schemas import (
    MCQGenerationRequest,
    NotesSummaryRequest,
    QuizEvaluationRequest,
    StudyAnswerResponse,
    StudyQuestionRequest,
    SubmittedAnswer,
)
from ai_service.service import EduSphereAIService


def test_config_mock_mode_detection() -> None:
    assert AIConfig(gemini_api_key="", use_mock_ai=False).is_mock_mode is True
    assert AIConfig(gemini_api_key="fake-key", use_mock_ai=True).is_mock_mode is True
    assert AIConfig(gemini_api_key="fake-key", use_mock_ai=False).is_mock_mode is False


def test_gemini_client_handles_unexpected_api_exception() -> None:
    client = GeminiClient(config=AIConfig(gemini_api_key="", use_mock_ai=False))
    # Simulate a live client whose models.generate_content raises an error
    client.config = AIConfig(gemini_api_key="fake-key", use_mock_ai=False)
    mock_sdk = MagicMock()
    mock_sdk.models.generate_content.side_effect = RuntimeError("Network timeout")
    client._client = mock_sdk

    with pytest.raises(AIServiceError, match="Unexpected error while calling Gemini API"):
        client.generate_structured(
            prompt="Explain gravity",
            response_schema=StudyAnswerResponse,
            mock_factory=lambda: StudyAnswerResponse(
                question="Explain gravity",
                simple_explanation="mock",
                step_by_step_answer=["step 1"],
                key_takeaway="takeaway",
                is_mock=True,
            ),
        )


def test_gemini_client_handles_invalid_json_response() -> None:
    client = GeminiClient(config=AIConfig(gemini_api_key="", use_mock_ai=False))
    client.config = AIConfig(gemini_api_key="fake-key", use_mock_ai=False)
    mock_response = MagicMock()
    mock_response.parsed = None
    mock_response.text = "{not valid json"

    mock_sdk = MagicMock()
    mock_sdk.models.generate_content.return_value = mock_response
    client._client = mock_sdk

    with pytest.raises(AIServiceError, match="did not match the expected schema"):
        client.generate_structured(
            prompt="Explain gravity",
            response_schema=StudyAnswerResponse,
            mock_factory=lambda: StudyAnswerResponse(
                question="Explain gravity",
                simple_explanation="mock",
                step_by_step_answer=["step 1"],
                key_takeaway="takeaway",
                is_mock=True,
            ),
        )


def test_edusphere_service_end_to_end_mock_mode() -> None:
    service = EduSphereAIService(config=AIConfig(gemini_api_key="", use_mock_ai=True))
    assert service.is_mock_mode is True

    study_res = service.ask_study_assistant(
        StudyQuestionRequest(question="What is Newton's Second Law?")
    )
    assert study_res.is_mock is True

    notes_res = service.summarize_notes(
        NotesSummaryRequest(
            pdf_text="Newton's second law states that force equals mass times acceleration."
        )
    )
    assert notes_res.is_mock is True

    mcq_res = service.generate_exam_mcqs(
        MCQGenerationRequest(topic="Newton's Laws", num_questions=2)
    )
    assert mcq_res.is_mock is True
    assert len(mcq_res.questions) == 2

    eval_res = service.evaluate_exam_answers(
        QuizEvaluationRequest(
            questions=mcq_res.questions,
            submitted_answers=[
                SubmittedAnswer(
                    question_id=q.question_id,
                    selected_option_index=q.correct_option_index,
                )
                for q in mcq_res.questions
            ],
        )
    )
    assert eval_res.score_percentage == 100.0
    assert eval_res.weak_topics == []
