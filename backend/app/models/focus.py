"""Study session database model for FocusGuard."""

from sqlalchemy import CheckConstraint, Column, DateTime, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from app.database import Base
from app.models.base_helpers import utcnow


class StudySession(Base):
    """Tracks FocusGuard study sessions and durations (in seconds)."""

    __tablename__ = "study_sessions"
    __table_args__ = (
        CheckConstraint("duration >= 0", name="ck_study_duration_non_negative"),
        CheckConstraint("status IN ('active', 'completed')", name="ck_study_status_valid"),
    )

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    duration = Column(Integer, nullable=False, default=0)  # Duration in seconds
    session_date = Column(DateTime(timezone=True), default=utcnow, nullable=False, index=True)
    started_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)
    ended_at = Column(DateTime(timezone=True), nullable=True)
    status = Column(String(20), nullable=False, default="completed")

    user = relationship("User", back_populates="study_sessions")
