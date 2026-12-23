"""Gemini API client wrapper with structured output, error handling, and mock mode."""

from __future__ import annotations

from collections.abc import Callable
from typing import TypeVar

from google import genai
from google.genai import errors as genai_errors
from google.genai import types
from pydantic import BaseModel, ValidationError

from ai_service.config import AIConfig, load_config

T = TypeVar("T", bound=BaseModel)


class AIServiceError(Exception):
    """Raised when the AI service fails to generate or validate a response."""

    def __init__(self, message: str, cause: Exception | None = None) -> None:
        super().__init__(message)
        self.cause = cause


class GeminiClient:
    """Thin wrapper around the official google-genai SDK with mock-mode fallback."""

    def __init__(self, config: AIConfig | None = None) -> None:
        self.config = config or load_config()
        self._client: genai.Client | None = None
        if not self.config.is_mock_mode:
            self._client = genai.Client(api_key=self.config.gemini_api_key)

    @property
    def is_mock_mode(self) -> bool:
        """Return True if this client is operating in mock mode."""
        return self.config.is_mock_mode

    def generate_structured(
        self,
        prompt: str,
        response_schema: type[T],
        mock_factory: Callable[[], T],
        system_instruction: str | None = None,
    ) -> T:
        """Generate a validated Pydantic response via Gemini or mock_factory."""
        if self.is_mock_mode:
            result = mock_factory()
            return self._mark_mock_flag(result, is_mock=True)

        if self._client is None:
            raise AIServiceError("Gemini client was not initialized.")

        try:
            response = self._client.models.generate_content(
                model=self.config.gemini_model,
                contents=prompt,
                config=types.GenerateContentConfig(
                    system_instruction=system_instruction,
                    response_mime_type="application/json",
                    response_schema=response_schema,
                    temperature=0.3,
                ),
            )
        except genai_errors.APIError as exc:
            raise AIServiceError(
                f"Gemini API request failed (status {exc.code}): {exc.message}",
                cause=exc,
            ) from exc
        except Exception as exc:
            raise AIServiceError(
                f"Unexpected error while calling Gemini API: {exc}",
                cause=exc,
            ) from exc

        parsed = getattr(response, "parsed", None)
        if isinstance(parsed, response_schema):
            return self._mark_mock_flag(parsed, is_mock=False)

        raw_text = getattr(response, "text", None)
        if not raw_text:
            raise AIServiceError("Gemini API returned an empty response.")

        try:
            validated = response_schema.model_validate_json(raw_text)
        except ValidationError as exc:
            raise AIServiceError(
                "Gemini API returned JSON that did not match the expected schema.",
                cause=exc,
            ) from exc

        return self._mark_mock_flag(validated, is_mock=False)

    @staticmethod
    def _mark_mock_flag(model: T, is_mock: bool) -> T:
        """Ensure the response's is_mock flag accurately reflects execution mode."""
        if "is_mock" in type(model).model_fields:
            return model.model_copy(update={"is_mock": is_mock})
        return model
