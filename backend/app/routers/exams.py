"""Exam Practice AI endpoints (generate & evaluate) and quiz attempt history."""

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.database import get_db
from app.models.quiz import QuizAttempt
from app.models.user import User
from app.schemas.ai import (
    ExamEvaluateRequest,
    ExamEvaluateResponse,
    ExamGenerateRequest,
    ExamGenerateResponse,
    ExamQuestionPlaceholder,
    QuizAttemptListResponse,
    QuizAttemptResponse,
)
from app.services.ai_integration import AIServiceAdapter, get_ai_service

router = APIRouter(tags=["Exam Practice & MCQs"])


@router.post(
    "/ai/exam/generate",
    response_model=ExamGenerateResponse,
    summary="Generate practice MCQs via Member 3's Exam Practice Agent",
)
def generate_exam(
    payload: ExamGenerateRequest,
    current_user: User = Depends(get_current_user),
    ai_service: AIServiceAdapter = Depends(get_ai_service),
) -> ExamGenerateResponse:
    """Forward exam generation request to Member 3's Exam Practice Agent."""
    _ = current_user  # Ensures authenticated access
    ai_result = ai_service.generate_exam(
        topic=payload.topic,
        num_questions=payload.num_questions,
        difficulty=payload.difficulty,
        source_notes=payload.source_notes,
    )
    questions = [
        ExamQuestionPlaceholder(**q) if isinstance(q, dict) else q
        for q in ai_result.questions
    ]
    return ExamGenerateResponse(
        topic=payload.topic,
        difficulty=payload.difficulty,
        num_questions=payload.num_questions,
        questions=questions,
        mode=ai_result.mode,
        is_placeholder=ai_result.is_placeholder,
        integration_note=ai_result.integration_note,
    )


@router.post(
    "/ai/exam/evaluate",
    response_model=ExamEvaluateResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Evaluate submitted exam answers and record the quiz attempt",
)
def evaluate_exam(
    payload: ExamEvaluateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    ai_service: AIServiceAdapter = Depends(get_ai_service),
) -> ExamEvaluateResponse:
    """Forward answers to Member 3's evaluator and persist the resulting quiz attempt."""
    ai_result = ai_service.evaluate_exam(
        topic=payload.topic,
        answers=[answer.model_dump() for answer in payload.answers],
        questions=[q.model_dump() for q in payload.questions],
    )

    attempt = QuizAttempt(
        user_id=current_user.id,
        topic=payload.topic,
        total_questions=ai_result.total_questions,
        correct_answers=ai_result.correct_answers,
        score=ai_result.score,
    )
    db.add(attempt)
    db.commit()
    db.refresh(attempt)

    return ExamEvaluateResponse(
        attempt=QuizAttemptResponse.model_validate(attempt),
        feedback=ai_result.feedback,
        weak_topics=ai_result.weak_topics,
        study_recommendation=ai_result.study_recommendation,
        mode=ai_result.mode,
        is_placeholder=ai_result.is_placeholder,
        integration_note=ai_result.integration_note,
    )


@router.get(
    "/exams/attempts",
    response_model=QuizAttemptListResponse,
    summary="List quiz attempts for the current user",
)
def list_quiz_attempts(
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> QuizAttemptListResponse:
    """Return paginated quiz attempts owned by the authenticated user."""
    query = db.query(QuizAttempt).filter(QuizAttempt.user_id == current_user.id)
    total = query.count()
    items = (
        query.order_by(QuizAttempt.created_at.desc(), QuizAttempt.id.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )
    return QuizAttemptListResponse(
        total=total,
        items=[QuizAttemptResponse.model_validate(item) for item in items],
    )
