"""EduSphere AI — FastAPI Backend Entry Point."""

from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.exceptions import register_exception_handlers
from app.database import get_db, init_db
from app.routers import auth, chat, exams, focus, library, notes


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Initialize database tables on application startup."""
    init_db()
    yield


def create_app() -> FastAPI:
    """Application factory configuring CORS, exception handlers, and API routers."""
    application = FastAPI(
        title=settings.app_name,
        version="1.0.0",
        description=(
            "Backend API and SQLite database service for EduSphere AI "
            "(Member 2: Backend Development & Database Management)."
        ),
        docs_url="/docs",
        redoc_url="/redoc",
        lifespan=lifespan,
    )

    # CORS configuration for Member 1's frontend
    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Safe global JSON error handlers
    register_exception_handlers(application)

    # Root & Health-check endpoints
    @application.get("/", tags=["Health"], summary="API Welcome")
    def root() -> dict:
        return {
            "service": settings.app_name,
            "status": "running",
            "docs": "/docs",
            "health": "/health",
        }

    @application.get(
        "/health",
        tags=["Health"],
        status_code=status.HTTP_200_OK,
        summary="Health check endpoint",
    )
    def health_check(db: Session = Depends(get_db)) -> dict:
        db.execute(text("SELECT 1"))
        return {
            "status": "healthy",
            "environment": settings.app_env,
            "database": "connected",
            "ai_integration_mode": settings.ai_integration_mode,
        }

    # Register API routers under configured prefix (default: /api)
    prefix = settings.api_v1_prefix
    application.include_router(auth.router, prefix=prefix)
    application.include_router(chat.router, prefix=prefix)
    application.include_router(notes.router, prefix=prefix)
    application.include_router(exams.router, prefix=prefix)
    application.include_router(library.router, prefix=prefix)
    application.include_router(focus.router, prefix=prefix)

    return application


app = create_app()
