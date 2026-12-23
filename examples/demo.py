"""Runnable demo of all three Member 3 AI features (works in mock or live mode)."""

from ai_service import EduSphereAIService
from ai_service.schemas import (
    MCQGenerationRequest,
    NotesSummaryRequest,
    QuizEvaluationRequest,
    StudyQuestionRequest,
    SubmittedAnswer,
)


def main() -> None:
    service = EduSphereAIService()
    mode_label = "MOCK MODE (no API key or USE_MOCK_AI=true)" if service.is_mock_mode else "LIVE GEMINI API"
    print(f"=== EduSphere AI Service Demo ({mode_label}) ===\n")

    # 1. AI Study Assistant
    print("1) AI Study Assistant")
    study_resp = service.ask_study_assistant(
        StudyQuestionRequest(
            question="What is photosynthesis and why is it important?",
            subject="Biology",
            grade_level="high school",
        )
    )
    print(study_resp.model_dump_json(indent=2))
    print()

    # 2. Notes Summarization Agent
    print("2) Notes Summarization Agent")
    notes_resp = service.summarize_notes(
        NotesSummaryRequest(
            pdf_text=(
                "Cellular respiration is the process by which cells break down glucose "
                "in the presence of oxygen to produce ATP, carbon dioxide, and water. "
                "It includes glycolysis, the Krebs cycle, and the electron transport chain."
            ),
            topic_hint="Cellular Respiration",
        )
    )
    print(notes_resp.model_dump_json(indent=2))
    print()

    # 3. Exam Practice Agent (Generate + Evaluate)
    print("3) Exam Practice Agent - Generate MCQs")
    mcq_resp = service.generate_exam_mcqs(
        MCQGenerationRequest(
            topic="Cellular Respiration",
            num_questions=2,
            difficulty="medium",
        )
    )
    print(mcq_resp.model_dump_json(indent=2))
    print()

    print("3b) Exam Practice Agent - Evaluate Submitted Answers")
    submitted = [
        SubmittedAnswer(
            question_id=mcq_resp.questions[0].question_id,
            selected_option_index=mcq_resp.questions[0].correct_option_index,
        ),
        SubmittedAnswer(
            question_id=mcq_resp.questions[1].question_id,
            selected_option_index=(mcq_resp.questions[1].correct_option_index + 1) % 4,
        ),
    ]
    eval_resp = service.evaluate_exam_answers(
        QuizEvaluationRequest(questions=mcq_resp.questions, submitted_answers=submitted)
    )
    print(eval_resp.model_dump_json(indent=2))


if __name__ == "__main__":
    main()
