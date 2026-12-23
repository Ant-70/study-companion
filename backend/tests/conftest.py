"""Pytest fixtures providing an isolated SQLite database and FastAPI TestClient."""

import os
from pathlib import Path
from typing import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session, sessionmaker
from sqlite3 import Connection as SQLite3Connection

# Ensure tests use explicit placeholder mode & deterministic test secret before importing app
os.environ.setdefault("AI_INTEGRATION_MODE", "placeholder")
os.environ.setdefault("JWT_SECRET_KEY", "test-secret-key-for-automated-pytest-suite-only-123456")

from app.database import Base, get_db  # noqa: E402
from app.main import app  # noqa: E402


@pytest.fixture()
def test_db_engine(tmp_path: Path):
    """Create a fresh temporary SQLite database per test function."""
    db_file = tmp_path / "test_edusphere.db"
    engine = create_engine(
        f"sqlite:///{db_file}",
        connect_args={"check_same_thread": False},
        future=True,
    )

    @event.listens_for(Engine, "connect")
    def _fk_on(dbapi_connection, _connection_record) -> None:
        if isinstance(dbapi_connection, SQLite3Connection):
            cursor = dbapi_connection.cursor()
            cursor.execute("PRAGMA foreign_keys=ON")
            cursor.close()

    Base.metadata.create_all(bind=engine)
    yield engine
    Base.metadata.drop_all(bind=engine)
    engine.dispose()


@pytest.fixture()
def db_session(test_db_engine) -> Generator[Session, None, None]:
    """Yield a SQLAlchemy session connected to the isolated test database."""
    TestingSessionLocal = sessionmaker(
        autocommit=False,
        autoflush=False,
        bind=test_db_engine,
        future=True,
    )
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()


@pytest.fixture()
def client(test_db_engine) -> Generator[TestClient, None, None]:
    """FastAPI TestClient wired to the isolated temporary SQLite database."""
    TestingSessionLocal = sessionmaker(
        autocommit=False,
        autoflush=False,
        bind=test_db_engine,
        future=True,
    )

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def register_and_get_headers(
    client: TestClient,
    name: str = "Aarav Sharma",
    email: str = "aarav@example.com",
    password: str = "StudyPass123",
) -> tuple[dict, dict]:
    """Helper to register a user and return (auth_headers, response_json)."""
    resp = client.post(
        "/api/auth/register",
        json={"name": name, "email": email, "password": password},
    )
    assert resp.status_code == 201, resp.text
    data = resp.json()
    headers = {"Authorization": f"Bearer {data['access_token']}"}
    return headers, data
