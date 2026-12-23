"""Custom application exceptions and safe FastAPI error handlers."""

import logging

from fastapi import FastAPI, HTTPException, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError

logger = logging.getLogger("edusphere.backend")


class AIServiceNotConnectedError(Exception):
    """Raised when Member 3's AI service is required but not yet connected."""

    def __init__(self, message: str = "Member 3's AI service is not connected.") -> None:
        super().__init__(message)
        self.message = message


class PDFProcessingError(Exception):
    """Raised when an uploaded PDF fails validation or text extraction."""

    def __init__(self, message: str, status_code: int = status.HTTP_400_BAD_REQUEST) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code


def register_exception_handlers(app: FastAPI) -> None:
    """Attach consistent JSON error handlers that never leak internal tracebacks."""

    @app.exception_handler(AIServiceNotConnectedError)
    async def ai_service_not_connected_handler(
        request: Request, exc: AIServiceNotConnectedError
    ) -> JSONResponse:
        return JSONResponse(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            content={
                "error": "ai_service_not_connected",
                "detail": exc.message,
                "hint": (
                    "Connect Member 3's AI service in app/services/ai_integration.py "
                    "using MEMBER2_API_INTEGRATION.md, or set AI_INTEGRATION_MODE=placeholder "
                    "for stub testing."
                ),
            },
        )

    @app.exception_handler(PDFProcessingError)
    async def pdf_processing_error_handler(
        request: Request, exc: PDFProcessingError
    ) -> JSONResponse:
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "error": "pdf_processing_error",
                "detail": exc.message,
            },
        )

    @app.exception_handler(HTTPException)
    async def http_exception_handler(request: Request, exc: HTTPException) -> JSONResponse:
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "error": "http_error",
                "detail": exc.detail,
            },
            headers=exc.headers,
        )

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(
        request: Request, exc: RequestValidationError
    ) -> JSONResponse:
        cleaned_errors = []
        for err in exc.errors():
            cleaned_errors.append(
                {
                    "field": ".".join(str(loc) for loc in err.get("loc", [])),
                    "message": err.get("msg", "Invalid input"),
                    "type": err.get("type", "value_error"),
                }
            )
        return JSONResponse(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            content={
                "error": "validation_error",
                "detail": "Request validation failed.",
                "errors": cleaned_errors,
            },
        )

    @app.exception_handler(SQLAlchemyError)
    async def sqlalchemy_exception_handler(
        request: Request, exc: SQLAlchemyError
    ) -> JSONResponse:
        logger.exception("Database error on %s %s", request.method, request.url.path)
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                "error": "database_error",
                "detail": "A database error occurred. Please try again later.",
            },
        )

    @app.exception_handler(Exception)
    async def unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
        logger.exception("Unhandled error on %s %s", request.method, request.url.path)
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                "error": "internal_server_error",
                "detail": "An unexpected error occurred. Please try again later.",
            },
        )
