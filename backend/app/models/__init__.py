"""Export all SQLAlchemy ORM models so metadata registration is automatic."""

from app.models.chat import ChatHistory
from app.models.focus import StudySession
from app.models.note import Note
from app.models.quiz import QuizAttempt
from app.models.user import User

__all__ = [
    "User",
    "ChatHistory",
    "Note",
    "QuizAttempt",
    "StudySession",
]
