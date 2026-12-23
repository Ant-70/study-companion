"""Tests for Feature 3: Exam Practice Agent (no API key required)."""

import pytest
from pydantic import ValidationError

from ai_service.agents.exam_practice import ExamPracticeAgent
from ai_service.config import AIConfig
from ai_service.llm_client import GeminiClient
from ai_service.schemas import (
    MCQGenerationRequest,
    MCQQuestion,
    QuizEvaluationRequest,
    SubmittedAnswer,
)


def _make_agent() -> ExamPracticeAgent:
    client = GeminiClient(config=AIConfig(gemini_api_key="", use_mock_ai=True))
    return ExamPracticeAgent(client)


def test_generate_mcqs_mock_mode() -> None:
    agent = _make_agent()
    request = MCQGenerationRequest(
        topic="Python Lists",
        num_questions=4,
        difficulty="easy",
    )
    response = agent.generate_mcqs(request)

    assert response.is_mock is True
    assert response.topic == "Python Lists"
    assert response.difficulty == "easy"
    assert len(response.questions) == 4
    for q in response.questions:
        assert len(q.options) == 4
        assert 0 <= q.correct_option_index <= 3
        assert q.explanation.strip() != ""


def test_mcq_request_validation() -> None:
    with pytest.raises(ValidationError):
        MCQGenerationRequest(topic=" ", num_questions=3)

    with pytest.raises(ValidationError):
        MCQGenerationRequest(topic="Algebra", num_questions=0)

    with pytest.raises(ValidationError):
        MCQGenerationRequest(topic="Algebra", num_questions=25)


def test_evaluate_quiz_identifies_weak_topics() -> None:
    agent = _make_agent()
    questions = [
        MCQQuestion(
            question_id="q1",
            topic="Kinematics",
            question="What is the SI unit of velocity?",
            options=["m/s", "m/s^2", "kg", "N"],
            correct_option_index=0,
            explanation="Velocity is displacement per unit time, measured in m/s.",
        ),
        MCQQuestion(
            question_id="q2",
            topic="Thermodynamics",
            question="Which law states energy cannot be created or destroyed?",
            options=["Zeroth law", "First law", "Second law", "Third law"],
            correct_option_index=1,
            explanation="The First Law of Thermodynamics is conservation of energy.",
        ),
    ]
    submitted = [
        SubmittedAnswer(question_id="q1", selected_option_index=0),  # correct
        SubmittedAnswer(question_id="q2", selected_option_index=2),  # wrong
    ]

    result = agent.evaluate_quiz(
        QuizEvaluationRequest(questions=questions, submitted_answers=submitted)
    )

    assert result.total_questions == 2
    assert result.correct_count == 1
    assert result.score_percentage == 50.0
    assert result.weak_topics == ["Thermodynamics"]
    assert result.topic_breakdown["Kinematics"] == {"correct": 1, "total": 1}
    assert result.topic_breakdown["Thermodynamics"] == {"correct": 0, "total": 1}
    assert "Thermodynamics" in result.study_recommendation


def test_evaluate_quiz_missing_answer_raises_value_error() -> None:
    agent = _make_agent()
    questions = [
        MCQQuestion(
            question_id="q1",
            topic="Algebra",
            question="Solve 2x = 6",
            options=["1", "2", "3", "4"],
            correct_option_index=2,
            explanation="x = 6 / 2 = 3.",
        )
    ]
    with pytest.raises(ValueError, match="Missing submitted answer"):
        agent.evaluate_quiz(
            QuizEvaluationRequest(
                questions=questions,
                submitted_answers=[SubmittedAnswer(question_id="q99", selected_option_index=0)],
            )
        )
