"""Comprehensive automated tests covering Phases 1–6 of EduSphere AI Backend."""

import pymupdf
import pytest
from sqlalchemy.exc import IntegrityError

from app.core.config import settings
from app.main import app
from app.models import ChatHistory, Note, QuizAttempt, StudySession, User
from app.services.ai_integration import AIServiceAdapter, get_ai_service
from tests.conftest import register_and_get_headers


def _make_pdf_bytes(text: str | None = None, encrypt_password: str | None = None) -> bytes:
    """Build a small valid PDF file completely in memory using PyMuPDF."""
    doc = pymupdf.open()
    page = doc.new_page()
    if text:
        page.insert_text((72, 72), text)
    if encrypt_password:
        pdf_bytes = doc.tobytes(
            encryption=pymupdf.PDF_ENCRYPT_AES_256,
            owner_pw=encrypt_password,
            user_pw=encrypt_password,
        )
    else:
        pdf_bytes = doc.tobytes()
    doc.close()
    return pdf_bytes


# ---------------------------------------------------------------------------
# Phase 1: Foundation, Health, Docs, CORS
# ---------------------------------------------------------------------------


def test_root_health_and_docs(client):
    root_resp = client.get("/")
    assert root_resp.status_code == 200
    assert root_resp.json()["status"] == "running"

    health_resp = client.get("/health")
    assert health_resp.status_code == 200
    body = health_resp.json()
    assert body["status"] == "healthy"
    assert body["database"] == "connected"

    docs_resp = client.get("/docs")
    assert docs_resp.status_code == 200

    openapi_resp = client.get("/openapi.json")
    assert openapi_resp.status_code == 200
    paths = openapi_resp.json()["paths"]
    for expected in [
        "/api/auth/register",
        "/api/auth/login",
        "/api/auth/me",
        "/api/ai/study-assistant",
        "/api/ai/summarize-notes",
        "/api/ai/exam/generate",
        "/api/ai/exam/evaluate",
        "/api/chat/history",
        "/api/library/upload",
        "/api/focus/sessions/start",
        "/api/focus/sessions/{session_id}/end",
        "/api/focus/sessions",
    ]:
        assert expected in paths, f"Missing expected endpoint: {expected}"


def test_cors_allows_frontend_origin(client):
    resp = client.options(
        "/health",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert resp.status_code == 200
    assert resp.headers.get("access-control-allow-origin") == "http://localhost:5173"


# ---------------------------------------------------------------------------
# Phase 2: Database Constraints & Cascade Relationships
# ---------------------------------------------------------------------------


def test_database_constraints_and_cascade_delete(db_session):
    user = User(name="DB Tester", email="db@example.com", password_hash="hashed-value")
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)

    db_session.add(ChatHistory(user_id=user.id, question="Q?", answer="A."))
    db_session.add(Note(user_id=user.id, title="T", original_text="Body text", summary="Sum"))
    db_session.add(
        QuizAttempt(
            user_id=user.id,
            topic="Algorithms",
            total_questions=10,
            correct_answers=8,
            score=80.0,
        )
    )
    db_session.add(StudySession(user_id=user.id, duration=600, status="completed"))
    db_session.commit()

    # Invalid quiz score (>100) must violate check constraint
    bad_quiz = QuizAttempt(
        user_id=user.id,
        topic="Invalid",
        total_questions=5,
        correct_answers=6,
        score=120.0,
    )
    db_session.add(bad_quiz)
    with pytest.raises(IntegrityError):
        db_session.commit()
    db_session.rollback()

    # Negative study duration must violate check constraint
    bad_session = StudySession(user_id=user.id, duration=-10, status="completed")
    db_session.add(bad_session)
    with pytest.raises(IntegrityError):
        db_session.commit()
    db_session.rollback()

    # Deleting user cascades to all owned records
    db_session.delete(user)
    db_session.commit()

    assert db_session.query(ChatHistory).count() == 0
    assert db_session.query(Note).count() == 0
    assert db_session.query(QuizAttempt).count() == 0
    assert db_session.query(StudySession).count() == 0


# ---------------------------------------------------------------------------
# Phase 3: Authentication & Protected Routes
# ---------------------------------------------------------------------------


def test_register_login_and_me_flow(client, db_session):
    headers, reg_data = register_and_get_headers(
        client,
        name="  Priya Verma  ",
        email="Priya@Example.COM",
        password="Password123",
    )
    assert reg_data["user"]["name"] == "Priya Verma"
    assert reg_data["user"]["email"] == "priya@example.com"
    assert "password" not in reg_data["user"]
    assert "password_hash" not in reg_data["user"]

    # Password stored in DB must be hashed (never plain text)
    db_user = db_session.query(User).filter(User.email == "priya@example.com").first()
    assert db_user is not None
    assert db_user.password_hash != "Password123"
    assert db_user.password_hash.startswith("$2")

    # Duplicate email returns 409
    dup_resp = client.post(
        "/api/auth/register",
        json={"name": "Priya Two", "email": "priya@example.com", "password": "Password123"},
    )
    assert dup_resp.status_code == 409

    # Login with valid credentials
    login_resp = client.post(
        "/api/auth/login",
        json={"email": "priya@example.com", "password": "Password123"},
    )
    assert login_resp.status_code == 200
    assert login_resp.json()["token_type"] == "bearer"

    # Login with wrong password returns 401
    wrong_resp = client.post(
        "/api/auth/login",
        json={"email": "priya@example.com", "password": "WrongPassword1"},
    )
    assert wrong_resp.status_code == 401

    # /me works with valid token
    me_resp = client.get("/api/auth/me", headers=headers)
    assert me_resp.status_code == 200
    assert me_resp.json()["email"] == "priya@example.com"


def test_auth_validation_and_missing_token(client):
    # Invalid email format
    bad_email = client.post(
        "/api/auth/register",
        json={"name": "Test User", "email": "not-an-email", "password": "Password123"},
    )
    assert bad_email.status_code == 422
    assert bad_email.json()["error"] == "validation_error"

    # Weak password (no digits)
    weak_pw = client.post(
        "/api/auth/register",
        json={"name": "Test User", "email": "weak@example.com", "password": "OnlyLettersPassword"},
    )
    assert weak_pw.status_code == 422

    # Protected endpoints reject missing and malformed tokens
    assert client.get("/api/auth/me").status_code == 401
    assert (
        client.get("/api/chat/history", headers={"Authorization": "Bearer fake.jwt.token"}).status_code
        == 401
    )


# ---------------------------------------------------------------------------
# Phase 4: AI Integration Placeholder & User Isolation
# ---------------------------------------------------------------------------


def test_ai_endpoints_placeholder_and_history_persistence(client):
    headers_a, _ = register_and_get_headers(client, email="usera@example.com")
    headers_b, _ = register_and_get_headers(client, name="User B", email="userb@example.com")

    app.dependency_overrides[get_ai_service] = lambda: AIServiceAdapter(mode="placeholder")
    try:
        # 1. Study Assistant
        chat_resp = client.post(
            "/api/ai/study-assistant",
            headers=headers_a,
            json={"question": "What is binary search?"},
        )
        assert chat_resp.status_code == 200
        chat_data = chat_resp.json()
        assert chat_data["is_placeholder"] is True
        assert chat_data["mode"] == "placeholder_stub"
        chat_id = chat_data["chat_id"]

        # Chat history for User A contains the item; User B sees none
        hist_a = client.get("/api/chat/history", headers=headers_a)
        assert hist_a.status_code == 200
        assert hist_a.json()["total"] == 1
        assert hist_a.json()["items"][0]["question"] == "What is binary search?"

        hist_b = client.get("/api/chat/history", headers=headers_b)
        assert hist_b.status_code == 200
        assert hist_b.json()["total"] == 0

        # User B cannot delete User A's chat item
        assert client.delete(f"/api/chat/history/{chat_id}", headers=headers_b).status_code == 404

        # 2. Summarize Notes
        note_resp = client.post(
            "/api/ai/summarize-notes",
            headers=headers_a,
            json={
                "title": "OS Scheduling",
                "text": "CPU scheduling algorithms include FCFS, SJF, and Round Robin.",
            },
        )
        assert note_resp.status_code == 201
        note_data = note_resp.json()
        assert note_data["is_placeholder"] is True
        note_id = note_data["note"]["id"]

        assert client.get("/api/notes", headers=headers_a).json()["total"] == 1
        assert client.get(f"/api/notes/{note_id}", headers=headers_b).status_code == 404
        assert client.delete(f"/api/notes/{note_id}", headers=headers_b).status_code == 404

        # 3. Exam Generate
        gen_resp = client.post(
            "/api/ai/exam/generate",
            headers=headers_a,
            json={"topic": "Graphs", "num_questions": 3, "difficulty": "easy"},
        )
        assert gen_resp.status_code == 200
        assert gen_resp.json()["is_placeholder"] is True
        assert gen_resp.json()["questions"] == []

        # 4. Exam Evaluate & Attempt Storage
        eval_resp = client.post(
            "/api/ai/exam/evaluate",
            headers=headers_a,
            json={
                "topic": "Graphs",
                "answers": [
                    {"question_id": "q1", "selected_option": "A"},
                    {"question_id": "q2", "selected_option": "C"},
                ],
            },
        )
        assert eval_resp.status_code == 201
        eval_data = eval_resp.json()
        assert eval_data["is_placeholder"] is True
        assert eval_data["attempt"]["total_questions"] == 2

        attempts_a = client.get("/api/exams/attempts", headers=headers_a)
        assert attempts_a.status_code == 200
        assert attempts_a.json()["total"] == 1
        assert client.get("/api/exams/attempts", headers=headers_b).json()["total"] == 0
    finally:
        app.dependency_overrides.pop(get_ai_service, None)


def test_ai_external_mode_returns_503_when_unconnected(client):
    headers, _ = register_and_get_headers(client, email="ext@example.com")

    def override_unconnected_ai():
        adapter = AIServiceAdapter(mode="external")
        adapter._service = None
        return adapter

    app.dependency_overrides[get_ai_service] = override_unconnected_ai
    try:
        resp = client.post(
            "/api/ai/study-assistant",
            headers=headers,
            json={"question": "Explain recursion."},
        )
        assert resp.status_code == 503
        assert resp.json()["error"] == "ai_service_not_connected"
    finally:
        app.dependency_overrides.pop(get_ai_service, None)


# ---------------------------------------------------------------------------
# Phase 5: PDF Library Validation & PyMuPDF Extraction
# ---------------------------------------------------------------------------


def test_pdf_library_upload_and_extraction(client):
    headers, _ = register_and_get_headers(client, email="pdfuser@example.com")
    pdf_bytes = _make_pdf_bytes("EduSphere AI test PDF content about Photosynthesis and ATP.")

    resp = client.post(
        "/api/library/upload",
        headers=headers,
        files={"file": ("../../biology_notes.pdf", pdf_bytes, "application/pdf")},
        data={"title": "Biology Chapter 1"},
    )
    assert resp.status_code == 201, resp.text
    data = resp.json()
    # Path traversal must be stripped
    assert data["filename"] == "biology_notes.pdf"
    assert data["page_count"] == 1
    assert "Photosynthesis" in data["note"]["original_text"]
    assert data["note"]["title"] == "Biology Chapter 1"
    assert data["note"]["source_filename"] == "biology_notes.pdf"
    assert data["is_placeholder"] is True

    lib_notes = client.get("/api/library/notes", headers=headers)
    assert lib_notes.status_code == 200
    assert lib_notes.json()["total"] == 1


def test_pdf_library_rejects_invalid_files(client, monkeypatch):
    headers, _ = register_and_get_headers(client, email="pdfinvalid@example.com")

    # Wrong extension
    resp_ext = client.post(
        "/api/library/upload",
        headers=headers,
        files={"file": ("malware.exe", b"MZfake", "application/octet-stream")},
    )
    assert resp_ext.status_code == 400
    assert resp_ext.json()["error"] == "pdf_processing_error"

    # Empty file
    resp_empty = client.post(
        "/api/library/upload",
        headers=headers,
        files={"file": ("empty.pdf", b"", "application/pdf")},
    )
    assert resp_empty.status_code == 400

    # Fake PDF magic bytes
    resp_fake = client.post(
        "/api/library/upload",
        headers=headers,
        files={"file": ("fake.pdf", b"not really a pdf", "application/pdf")},
    )
    assert resp_fake.status_code == 400

    # Corrupted PDF body
    resp_corrupt = client.post(
        "/api/library/upload",
        headers=headers,
        files={"file": ("corrupt.pdf", b"%PDF-1.7 garbage data", "application/pdf")},
    )
    assert resp_corrupt.status_code == 400

    # Blank / image-only PDF (no extractable text)
    blank_pdf = _make_pdf_bytes(text=None)
    resp_blank = client.post(
        "/api/library/upload",
        headers=headers,
        files={"file": ("blank.pdf", blank_pdf, "application/pdf")},
    )
    assert resp_blank.status_code == 422

    # Encrypted PDF
    encrypted_pdf = _make_pdf_bytes(text="Secret notes", encrypt_password="lock")
    resp_encrypted = client.post(
        "/api/library/upload",
        headers=headers,
        files={"file": ("locked.pdf", encrypted_pdf, "application/pdf")},
    )
    assert resp_encrypted.status_code == 400

    # Oversize PDF check
    monkeypatch.setattr(settings, "max_pdf_size_mb", 1)
    big_pdf = b"%PDF-1.7" + b"0" * (1024 * 1024 + 10)
    resp_big = client.post(
        "/api/library/upload",
        headers=headers,
        files={"file": ("huge.pdf", big_pdf, "application/pdf")},
    )
    assert resp_big.status_code == 413


# ---------------------------------------------------------------------------
# Phase 6: FocusGuard Study Sessions
# ---------------------------------------------------------------------------


def test_focus_guard_session_lifecycle(client):
    headers_a, _ = register_and_get_headers(client, email="focusa@example.com")
    headers_b, _ = register_and_get_headers(client, name="Focus B", email="focusb@example.com")

    # Start active session
    start_resp = client.post("/api/focus/sessions/start", headers=headers_a)
    assert start_resp.status_code == 201
    session_id = start_resp.json()["id"]
    assert start_resp.json()["status"] == "active"

    # Another user cannot end User A's session
    assert (
        client.post(f"/api/focus/sessions/{session_id}/end", headers=headers_b).status_code == 404
    )

    # End session with explicit duration
    end_resp = client.post(
        f"/api/focus/sessions/{session_id}/end",
        headers=headers_a,
        json={"duration": 1500},
    )
    assert end_resp.status_code == 200
    assert end_resp.json()["status"] == "completed"
    assert end_resp.json()["duration"] == 1500
    assert end_resp.json()["ended_at"] is not None

    # Ending already completed session returns 409
    double_end = client.post(f"/api/focus/sessions/{session_id}/end", headers=headers_a)
    assert double_end.status_code == 409

    # Save a completed session directly
    create_resp = client.post(
        "/api/focus/sessions",
        headers=headers_a,
        json={"duration": 900},
    )
    assert create_resp.status_code == 201
    assert create_resp.json()["duration"] == 900

    # List history and verify aggregate stats
    hist_resp = client.get("/api/focus/sessions", headers=headers_a)
    assert hist_resp.status_code == 200
    hist = hist_resp.json()
    assert hist["total_sessions"] == 2
    assert hist["completed_sessions"] == 2
    assert hist["total_duration_seconds"] == 2400

    # User B has no sessions
    assert client.get("/api/focus/sessions", headers=headers_b).json()["total_sessions"] == 0

    # Invalid negative duration rejected
    bad_resp = client.post(
        "/api/focus/sessions",
        headers=headers_a,
        json={"duration": -5},
    )
    assert bad_resp.status_code == 422
