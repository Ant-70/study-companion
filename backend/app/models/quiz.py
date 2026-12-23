"""Quiz attempts database model for Exam Practice & MCQ evaluation."""

from sqlalchemy import CheckConstraint, Column, DateTime, Float, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from app.database import Base
from app.models.base_helpers import utcnow


class QuizAttempt(Base):
    """Tracks a user's evaluated exam/quiz attempt and score."""

    __tablename__ = "quiz_attempts"
    __table_args__ = (
        CheckConstraint("total_questions >= 0", name="ck_quiz_total_non_negative"),
        CheckConstraint("correct_answers >= 0", name="ck_quiz_correct_non_negative"),
        CheckConstraint("correct_answers <= total_questions", name="ck_quiz_correct_lte_total"),
        CheckConstraint("score >= 0 AND score <= 100", name="ck_quiz_score_range"),
    )

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    topic = Column(String(255), nullable=False, index=True)
    total_questions = Column(Integer, nullable=False)
    correct_answers = Column(Integer, nullable=False)
    score = Column(Float, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False, index=True)

    user = relationship("User", back_populates="quiz_attempts")
