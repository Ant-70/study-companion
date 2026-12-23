"""AI Study Assistant endpoint and chat history routes."""

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.database import get_db
from app.models.chat import ChatHistory
from app.models.user import User
from app.schemas.ai import (
    ChatHistoryItem,
    ChatHistoryResponse,
    StudyAssistantRequest,
    StudyAssistantResponse,
)
from app.services.ai_integration import AIServiceAdapter, get_ai_service

router = APIRouter(tags=["AI Study Assistant & Chat"])


@router.post(
    "/ai/study-assistant",
    response_model=StudyAssistantResponse,
    summary="Ask the AI Study Assistant a question",
)
def study_assistant(
    payload: StudyAssistantRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    ai_service: AIServiceAdapter = Depends(get_ai_service),
) -> StudyAssistantResponse:
    """Forward question to Member 3's AI Study Assistant and persist chat history."""
    ai_result = ai_service.ask_study_assistant(
        question=payload.question,
        context=payload.context,
        subject=payload.subject,
        grade_level=payload.grade_level,
    )

    chat_record = ChatHistory(
        user_id=current_user.id,
        question=payload.question,
        answer=ai_result.answer,
    )
    db.add(chat_record)
    db.commit()
    db.refresh(chat_record)

    return StudyAssistantResponse(
        chat_id=chat_record.id,
        question=chat_record.question,
        answer=chat_record.answer,
        steps=ai_result.steps,
        key_takeaway=ai_result.key_takeaway,
        mode=ai_result.mode,
        is_placeholder=ai_result.is_placeholder,
        integration_note=ai_result.integration_note,
        created_at=chat_record.created_at,
    )


@router.get(
    "/chat/history",
    response_model=ChatHistoryResponse,
    summary="Retrieve the current user's chat history",
)
def get_chat_history(
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ChatHistoryResponse:
    """Return paginated chat history owned by the authenticated user."""
    query = db.query(ChatHistory).filter(ChatHistory.user_id == current_user.id)
    total = query.count()
    items = (
        query.order_by(ChatHistory.created_at.desc(), ChatHistory.id.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )
    return ChatHistoryResponse(
        total=total,
        items=[ChatHistoryItem.model_validate(item) for item in items],
    )


@router.delete(
    "/chat/history/{chat_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a chat history item owned by the current user",
)
def delete_chat_item(
    chat_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Response:
    """Delete a single chat record belonging to the authenticated user."""
    chat_record = (
        db.query(ChatHistory)
        .filter(ChatHistory.id == chat_id, ChatHistory.user_id == current_user.id)
        .first()
    )
    if chat_record is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat history entry not found.",
        )

    db.delete(chat_record)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
