"""Feature 3: Exam Practice Agent (MCQ generation and answer evaluation)."""

from __future__ import annotations

from ai_service.llm_client import GeminiClient
from ai_service.schemas import (
    MCQGenerationRequest,
    MCQGenerationResponse,
    MCQQuestion,
    QuestionEvaluation,
    QuizEvaluationRequest,
    QuizEvaluationResponse,
)

_SYSTEM_INSTRUCTION = (
    "You are EduSphere AI's Exam Practice Agent. Generate clear multiple-choice "
    "questions with exactly four options (0-3), one correct_option_index, and a "
    "helpful explanation for why the correct option is right."
)


class ExamPracticeAgent:
    """Generates MCQs with explanations and evaluates student answers for weak topics."""

    def __init__(self, client: GeminiClient) -> None:
        self._client = client

    def generate_mcqs(self, request: MCQGenerationRequest) -> MCQGenerationResponse:
        """Generate multiple-choice questions for a topic and difficulty."""
        notes_section = (
            f"Reference Notes:\n\"\"\"\n{request.source_notes}\n\"\"\"\n\n"
            if request.source_notes
            else ""
        )
        prompt = (
            f"Topic: {request.topic}\n"
            f"Difficulty: {request.difficulty}\n"
            f"Number of Questions: {request.num_questions}\n"
            f"{notes_section}"
            "Generate the requested number of MCQs. Each question must have:\n"
            "- a unique question_id (e.g. 'q1', 'q2', ...)\n"
            "- a specific sub-topic/topic label\n"
            "- the question text\n"
            "- exactly 4 options\n"
            "- correct_option_index (0, 1, 2, or 3)\n"
            "- a clear explanation of the correct answer."
        )

        return self._client.generate_structured(
            prompt=prompt,
            response_schema=MCQGenerationResponse,
            system_instruction=_SYSTEM_INSTRUCTION,
            mock_factory=lambda: self._build_mock_mcqs(request),
        )

    def evaluate_quiz(self, request: QuizEvaluationRequest) -> QuizEvaluationResponse:
        """Evaluate submitted MCQ answers and identify weak topics."""
        question_map = {q.question_id: q for q in request.questions}
        answer_map = {a.question_id: a for a in request.submitted_answers}

        results: list[QuestionEvaluation] = []
        topic_breakdown: dict[str, dict[str, int]] = {}
        correct_count = 0

        for question in request.questions:
            submitted = answer_map.get(question.question_id)
            if submitted is None:
                raise ValueError(
                    f"Missing submitted answer for question_id '{question.question_id}'."
                )

            is_correct = submitted.selected_option_index == question.correct_option_index
            if is_correct:
                correct_count += 1

            stats = topic_breakdown.setdefault(question.topic, {"correct": 0, "total": 0})
            stats["total"] += 1
            if is_correct:
                stats["correct"] += 1

            results.append(
                QuestionEvaluation(
                    question_id=question.question_id,
                    topic=question.topic,
                    is_correct=is_correct,
                    selected_option_index=submitted.selected_option_index,
                    correct_option_index=question.correct_option_index,
                    explanation=question.explanation,
                )
            )

        for answer in request.submitted_answers:
            if answer.question_id not in question_map:
                raise ValueError(
                    f"Submitted answer references unknown question_id '{answer.question_id}'."
                )

        total_questions = len(request.questions)
        score_percentage = round((correct_count / total_questions) * 100, 2)

        weak_topics = [
            topic
            for topic, stats in topic_breakdown.items()
            if (stats["correct"] / stats["total"]) < 0.7
        ]

        if weak_topics:
            study_recommendation = (
                "Focus your next study session on: " + ", ".join(weak_topics) + "."
            )
        else:
            study_recommendation = (
                "Great work! You scored well across all tested topics. Try a harder difficulty next."
            )

        return QuizEvaluationResponse(
            total_questions=total_questions,
            correct_count=correct_count,
            score_percentage=score_percentage,
            weak_topics=weak_topics,
            topic_breakdown=topic_breakdown,
            results=results,
            study_recommendation=study_recommendation,
            is_mock=False,
        )

    @staticmethod
    def _build_mock_mcqs(request: MCQGenerationRequest) -> MCQGenerationResponse:
        questions: list[MCQQuestion] = []
        for idx in range(1, request.num_questions + 1):
            subtopic = f"{request.topic} (Part {idx})" if request.num_questions > 1 else request.topic
            correct_idx = (idx - 1) % 4
            options = [
                f"[MOCK] Option A for {subtopic}",
                f"[MOCK] Option B for {subtopic}",
                f"[MOCK] Option C for {subtopic}",
                f"[MOCK] Option D for {subtopic}",
            ]
            options[correct_idx] = f"[MOCK] Correct answer for {subtopic}"
            questions.append(
                MCQQuestion(
                    question_id=f"q{idx}",
                    topic=subtopic,
                    question=(
                        f"[MOCK MODE - {request.difficulty}] Practice question {idx} "
                        f"about {request.topic}?"
                    ),
                    options=options,
                    correct_option_index=correct_idx,
                    explanation=(
                        f"[MOCK MODE] Option {correct_idx + 1} is marked correct for "
                        f"demonstration purposes."
                    ),
                )
            )

        return MCQGenerationResponse(
            topic=request.topic,
            difficulty=request.difficulty,
            questions=questions,
            is_mock=True,
        )
