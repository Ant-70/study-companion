"""Feature 1: AI Study Assistant agent."""

from __future__ import annotations

from ai_service.llm_client import GeminiClient
from ai_service.schemas import StudyAnswerResponse, StudyQuestionRequest

_SYSTEM_INSTRUCTION = (
    "You are EduSphere AI's Study Assistant. Explain academic concepts in simple, "
    "beginner-friendly language. Always break the answer down into clear, numbered "
    "step-by-step points and end with a concise key takeaway."
)


class StudyAssistantAgent:
    """Answers student questions with simple explanations and step-by-step breakdowns."""

    def __init__(self, client: GeminiClient) -> None:
        self._client = client

    def answer_question(self, request: StudyQuestionRequest) -> StudyAnswerResponse:
        """Explain a student's question in simple language with step-by-step reasoning."""
        subject_line = f"Subject: {request.subject}\n" if request.subject else ""
        prompt = (
            f"Student Grade Level: {request.grade_level}\n"
            f"{subject_line}"
            f"Student Question: {request.question}\n\n"
            "Provide:\n"
            "1. The original question.\n"
            "2. A simple explanation in plain language.\n"
            "3. A list of clear step-by-step points.\n"
            "4. One short key takeaway."
        )

        return self._client.generate_structured(
            prompt=prompt,
            response_schema=StudyAnswerResponse,
            system_instruction=_SYSTEM_INSTRUCTION,
            mock_factory=lambda: self._build_mock_response(request),
        )

    @staticmethod
    def _build_mock_response(request: StudyQuestionRequest) -> StudyAnswerResponse:
        subject_label = request.subject or "General Studies"
        return StudyAnswerResponse(
            question=request.question,
            simple_explanation=(
                f"[MOCK MODE - {subject_label}] This is a simulated beginner-friendly "
                f"explanation tailored for {request.grade_level} level for: '{request.question}'."
            ),
            step_by_step_answer=[
                "Step 1: Identify the core concept or problem statement in your question.",
                "Step 2: Break the idea into smaller, familiar parts using everyday examples.",
                "Step 3: Connect those parts together to see how the final answer works.",
            ],
            key_takeaway=(
                "[MOCK MODE] Focus on understanding the core rule first, then practice "
                "applying it step by step."
            ),
            is_mock=True,
        )
