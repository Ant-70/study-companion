"""End-to-end integration tests between Member 2's FastAPI backend and Member 3's AI service."""

import pytest

from app.main import app
from app.services.ai_integration import AIServiceAdapter, get_ai_service
from tests.conftest import register_and_get_headers


@pytest.fixture()
def external_client(client):
    """TestClient with AI_INTEGRATION_MODE='external' wired to EduSphereAIService."""
    app.dependency_overrides[get_ai_service] = lambda: AIServiceAdapter(mode="external")
    try:
        yield client
    finally:
        app.dependency_overrides.pop(get_ai_service, None)


def test_integrated_study_assistant_and_chat_history(external_client):
    headers, _ = register_and_get_headers(external_client, email="int_study@example.com")

    resp = external_client.post(
        "/api/ai/study-assistant",
        headers=headers,
        json={
            "question": "Why does ice float on water?",
            "subject": "Physics",
            "grade_level": "high school",
        },
    )
    assert resp.status_code == 200, resp.text
    data = resp.json()
    assert data["is_placeholder"] is False
    assert data["mode"] in {"ai_service_mock", "ai_service_live"}
    assert len(data["steps"]) >= 1
    assert data["key_takeaway"]

    hist = external_client.get("/api/chat/history", headers=headers)
    assert hist.status_code == 200
    assert hist.json()["total"] == 1
    assert hist.json()["items"][0]["question"] == "Why does ice float on water?"


def test_integrated_notes_summarizer(external_client):
    headers, _ = register_and_get_headers(external_client, email="int_notes@example.com")

    resp = external_client.post(
        "/api/ai/summarize-notes",
        headers=headers,
        json={
            "title": "Cellular Respiration",
            "text": (
                "Cellular respiration breaks down glucose in the presence of oxygen "
                "to produce ATP, carbon dioxide, and water."
            ),
        },
    )
    assert resp.status_code == 201, resp.text
    data = resp.json()
    assert data["is_placeholder"] is False
    assert data["mode"] in {"ai_service_mock", "ai_service_live"}
    assert len(data["key_concepts"]) >= 1
    assert len(data["revision_notes"]) >= 1
    assert "Key Concepts:" in data["note"]["summary"]


def test_integrated_exam_generate_and_evaluate(external_client):
    headers, _ = register_and_get_headers(external_client, email="int_exam@example.com")

    gen_resp = external_client.post(
        "/api/ai/exam/generate",
        headers=headers,
        json={"topic": "Python Lists", "num_questions": 2, "difficulty": "easy"},
    )
    assert gen_resp.status_code == 200, gen_resp.text
    gen_data = gen_resp.json()
    assert gen_data["is_placeholder"] is False
    assert gen_data["mode"] in {"ai_service_mock", "ai_service_live"}
    assert len(gen_data["questions"]) == 2

    q1, q2 = gen_data["questions"]
    eval_resp = external_client.post(
        "/api/ai/exam/evaluate",
        headers=headers,
        json={
            "topic": "Python Lists",
            "questions": gen_data["questions"],
            "answers": [
                {
                    "question_id": q1["question_id"],
                    "selected_option_index": q1["correct_option_index"],
                },
                {
                    "question_id": q2["question_id"],
                    "selected_option_index": (q2["correct_option_index"] + 1) % 4,
                },
            ],
        },
    )
    assert eval_resp.status_code == 201, eval_resp.text
    eval_data = eval_resp.json()
    assert eval_data["is_placeholder"] is False
    assert eval_data["mode"] == "ai_service_deterministic"
    assert eval_data["attempt"]["total_questions"] == 2
    assert eval_data["attempt"]["correct_answers"] == 1
    assert eval_data["attempt"]["score"] == 50.0
    assert len(eval_data["weak_topics"]) == 1
    assert eval_data["study_recommendation"]
