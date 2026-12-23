"""Shared UTC timestamp helper for SQLAlchemy models."""

from datetime import datetime, timezone


def utcnow() -> datetime:
    """Return the current timezone-aware UTC datetime."""
    return datetime.now(timezone.utc)
