"""Configuration loader for EduSphere AI's Member 3 AI service."""

from __future__ import annotations

import os
from pathlib import Path

from dotenv import load_dotenv
from pydantic import BaseModel, Field


def _load_environment() -> None:
    """Load environment variables from .env in the project root if present."""
    project_root = Path(__file__).resolve().parent.parent
    env_path = project_root / ".env"
    if env_path.exists():
        load_dotenv(dotenv_path=env_path, override=False)
    else:
        load_dotenv(override=False)


class AIConfig(BaseModel):
    """Runtime settings for the Gemini AI client."""

    gemini_api_key: str = Field(default="", description="Google Gemini API key.")
    gemini_model: str = Field(
        default="gemini-3.5-flash-lite",
        description="Gemini model identifier used for live API calls.",
    )
    use_mock_ai: bool = Field(
        default=False,
        description="Force mock mode even when an API key is configured.",
    )

    @property
    def is_mock_mode(self) -> bool:
        """Return True when mock responses should be used instead of live Gemini."""
        return self.use_mock_ai or not self.gemini_api_key.strip()


def load_config() -> AIConfig:
    """Load AIConfig from environment variables and .env."""
    _load_environment()
    raw_mock = os.getenv("USE_MOCK_AI", "false").strip().lower()
    use_mock = raw_mock in {"1", "true", "yes", "on"}
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    model = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite").strip() or "gemini-3.5-flash-lite"

    return AIConfig(
        gemini_api_key=api_key,
        gemini_model=model,
        use_mock_ai=use_mock,
    )
