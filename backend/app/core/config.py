"""Environment-driven application configuration using Pydantic Settings."""

from functools import lru_cache
from typing import List

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Central configuration loaded from environment variables and optional `.env` file."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # Application metadata
    app_name: str = "EduSphere AI Backend"
    app_env: str = "development"
    debug: bool = False
    api_v1_prefix: str = "/api"

    # Server
    host: str = "127.0.0.1"
    port: int = 8000

    # CORS origins for Member 1's frontend
    cors_origins: str = (
        "http://localhost:3000,http://localhost:5173,"
        "http://127.0.0.1:3000,http://127.0.0.1:5173"
    )

    # Database
    database_url: str = "sqlite:///./edusphere.db"

    # JWT Security
    jwt_secret_key: str = "dev-only-insecure-secret-change-in-env-before-deployment"
    jwt_algorithm: str = "HS256"
    jwt_access_token_expire_minutes: int = 60

    # PDF upload limits
    max_pdf_size_mb: int = 10
    max_pdf_pages: int = 200

    # Member 3 AI Service Integration
    # Supported modes: "external" (connected EduSphereAIService) or "placeholder" (stub responses)
    ai_integration_mode: str = "external"
    ai_service_path: str = ""
    ai_service_url: str = ""
    gemini_api_key: str = ""

    @field_validator("ai_integration_mode")
    @classmethod
    def validate_ai_mode(cls, value: str) -> str:
        normalized = value.strip().lower()
        if normalized not in {"placeholder", "external"}:
            raise ValueError("AI_INTEGRATION_MODE must be 'placeholder' or 'external'.")
        return normalized

    @property
    def cors_origins_list(self) -> List[str]:
        """Parse comma-separated CORS origins into a clean list."""
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def max_pdf_size_bytes(self) -> int:
        """Convert max PDF size from MB to bytes."""
        return self.max_pdf_size_mb * 1024 * 1024


@lru_cache
def get_settings() -> Settings:
    """Return a cached Settings instance."""
    return Settings()


settings = get_settings()
