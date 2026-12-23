# EduSphere AI — Backend API (Member 2)

Backend and database service for **EduSphere AI**, built with **FastAPI**, **SQLAlchemy**, **SQLite**, **JWT Auth**, **bcrypt**, and **PyMuPDF**.

> **Team Responsibilities**
> - **Member 1:** Frontend (connects via CORS & REST APIs)
> - **Member 2 (this folder):** Backend API & Database Management
> - **Member 3:** AI Agents & Gemini integration (connected via `app/services/ai_integration.py`)

---

## 1. Folder Structure

```text
backend/
├── app/
│   ├── main.py                  # FastAPI entry point, CORS, /health, /docs
│   ├── database.py              # SQLAlchemy engine, SQLite FK pragma, Base, get_db()
│   ├── core/
│   │   ├── config.py            # Environment config via Pydantic Settings
│   │   ├── security.py          # bcrypt hashing + PyJWT auth + get_current_user
│   │   └── exceptions.py        # Safe global JSON error handlers
│   ├── models/
│   │   ├── base_helpers.py      # UTC timestamp helper
│   │   ├── user.py              # users table
│   │   ├── chat.py              # chat_history table
│   │   ├── note.py              # notes table
│   │   ├── quiz.py              # quiz_attempts table
│   │   └── focus.py             # study_sessions table
│   ├── schemas/
│   │   ├── auth.py              # Auth request/response schemas
│   │   ├── ai.py                # AI, chat, notes, exam schemas
│   │   ├── library.py           # PDF upload response schema
│   │   └── focus.py             # FocusGuard schemas
│   ├── routers/
│   │   ├── auth.py              # /api/auth/*
│   │   ├── chat.py              # /api/ai/study-assistant, /api/chat/history
│   │   ├── notes.py             # /api/ai/summarize-notes, /api/notes/*
│   │   ├── exams.py             # /api/ai/exam/*, /api/exams/attempts
│   │   ├── library.py           # /api/library/*
│   │   └── focus.py             # /api/focus/*
│   └── services/
│       ├── ai_integration.py    # Placeholder adapter for Member 3's AI service
│       └── pdf_service.py       # In-memory PDF validation & PyMuPDF extraction
├── tests/
│   ├── conftest.py              # Isolated SQLite test DB & TestClient fixtures
│   └── test_api.py              # Automated tests for Phases 1–6
├── requirements.txt             # Pinned compatible dependencies
├── .env.example                 # Safe environment template
├── .gitignore                   # Blocks .env, .venv, *.db, caches
├── DEVELOPMENT_PROGRESS.md      # Handover & progress log
└── README.md
```

---

## 2. Quick Start (Windows PowerShell)

```powershell
# 1. Go to the backend directory
cd "C:\Users\HP\.gemini\antigravity\scratch\EduSphere_AI\backend"

# 2. Create a virtual environment (already created if you used this workspace)
python -m venv .venv

# 3. Activate the virtual environment
.\.venv\Scripts\Activate.ps1

# 4. Install dependencies
python -m pip install -r requirements.txt

# 5. Create your local environment file from the template (never commit .env!)
Copy-Item .env.example .env

# 6. Generate a strong JWT secret and paste it into .env as JWT_SECRET_KEY
python -c "import secrets; print(secrets.token_urlsafe(48))"

# 7. Start the development server
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

> **Tip:** If PowerShell blocks `Activate.ps1`, you can run commands directly with `.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload`.

Once running, open:
- **Swagger UI:** http://127.0.0.1:8000/docs
- **ReDoc:** http://127.0.0.1:8000/redoc
- **Health Check:** http://127.0.0.1:8000/health

---

## 3. Running Automated Tests

```powershell
cd "C:\Users\HP\.gemini\antigravity\scratch\EduSphere_AI\backend"
.\.venv\Scripts\python.exe -m pytest -v
```

---

## 4. Database Models (SQLAlchemy + SQLite)

Foreign keys are enforced on SQLite via `PRAGMA foreign_keys=ON`.

| Table | Columns | Relationships / Constraints |
|---|---|---|
| `users` | `id`, `name`, `email` (unique, indexed), `password_hash`, `created_at` | One-to-many with all user tables (`ON DELETE CASCADE`) |
| `chat_history` | `id`, `user_id` (FK), `question`, `answer`, `created_at` | Belongs to `users` |
| `notes` | `id`, `user_id` (FK), `title`, `original_text`, `summary`, `source_filename` (nullable), `created_at` | Belongs to `users` |
| `quiz_attempts` | `id`, `user_id` (FK), `topic`, `total_questions`, `correct_answers`, `score`, `created_at` | `total_questions >= 0`, `0 <= correct_answers <= total_questions`, `0 <= score <= 100` |
| `study_sessions` | `id`, `user_id` (FK), `duration` (seconds), `session_date`, `started_at`, `ended_at` (nullable), `status` | `duration >= 0`, `status IN ('active', 'completed')` |

---

## 5. Connecting Member 3's AI Service

During setup, Member 3's AI service folder and `MEMBER2_API_INTEGRATION.md` were **not present** on this machine. No AI logic was duplicated or invented.

Instead, [ai_integration.py](app/services/ai_integration.py) defines an explicit `AIServiceAdapter`:

- **`AI_INTEGRATION_MODE=placeholder`** *(default)*: Returns clearly tagged placeholder responses (`"is_placeholder": true`, `"mode": "placeholder_stub"`) so all endpoints, DB writes, and tests can run safely before integration.
- **`AI_INTEGRATION_MODE=external`**: Calls Member 3's connected methods. Until wired, it returns HTTP `503 Service Unavailable` (`ai_service_not_connected`).

When you receive Member 3's folder and `MEMBER2_API_INTEGRATION.md`:
1. Set `AI_SERVICE_PATH` (or `AI_SERVICE_URL`) in `.env`.
2. Wire the real methods inside the `if self.mode == "external":` blocks of `app/services/ai_integration.py`.
3. Align any Pydantic schema fields in `app/schemas/ai.py` **after documenting proposed changes with Member 1 & Member 3**.
4. Switch `.env` to `AI_INTEGRATION_MODE=external` and re-run `pytest`.

---

## 6. API Reference & Example JSON

All protected endpoints require the header:

```http
Authorization: Bearer <access_token>
```

### Health
- `GET /` — API status summary
- `GET /health` — Verifies database connectivity and reports `ai_integration_mode`

### Authentication (`/api/auth`)
- `POST /api/auth/register`
  ```json
  {
    "name": "Aarav Sharma",
    "email": "aarav@example.com",
    "password": "StudyPass123"
  }
  ```
  Response (`201 Created`):
  ```json
  {
    "access_token": "<jwt-token>",
    "token_type": "bearer",
    "expires_in_minutes": 60,
    "user": {
      "id": 1,
      "name": "Aarav Sharma",
      "email": "aarav@example.com",
      "created_at": "2026-12-21T16:00:00Z"
    }
  }
  ```
- `POST /api/auth/login`
  ```json
  {
    "email": "aarav@example.com",
    "password": "StudyPass123"
  }
  ```
- `GET /api/auth/me` *(Protected)* — Returns current user profile.

### AI & Chat (`/api/ai/*`, `/api/chat/*`)
- `POST /api/ai/study-assistant` *(Protected)*
  ```json
  {
    "question": "Explain Newton's second law with a simple example.",
    "context": null
  }
  ```
  Response (`200 OK`):
  ```json
  {
    "chat_id": 1,
    "question": "Explain Newton's second law with a simple example.",
    "answer": "[PLACEHOLDER RESPONSE — AI Study Assistant not connected yet] ...",
    "mode": "placeholder_stub",
    "is_placeholder": true,
    "integration_note": "...",
    "created_at": "2026-12-21T16:01:00Z"
  }
  ```
- `GET /api/chat/history?limit=50&offset=0` *(Protected)*
- `DELETE /api/chat/history/{chat_id}` *(Protected)*

### Notes & Summarization (`/api/ai/summarize-notes`, `/api/notes/*`)
- `POST /api/ai/summarize-notes` *(Protected)*
  ```json
  {
    "title": "Physics Chapter 3",
    "text": "Newton's second law states that force equals mass times acceleration."
  }
  ```
- `GET /api/notes?limit=50&offset=0` *(Protected)*
- `GET /api/notes/{note_id}` *(Protected)*
- `DELETE /api/notes/{note_id}` *(Protected)*

### Exam Practice (`/api/ai/exam/*`, `/api/exams/*`)
- `POST /api/ai/exam/generate` *(Protected)*
  ```json
  {
    "topic": "Binary Trees",
    "num_questions": 5,
    "difficulty": "medium"
  }
  ```
- `POST /api/ai/exam/evaluate` *(Protected)*
  ```json
  {
    "topic": "Binary Trees",
    "answers": [
      { "question_id": "q1", "selected_option": "A" },
      { "question_id": "q2", "selected_option": "C" }
    ]
  }
  ```
- `GET /api/exams/attempts?limit=50&offset=0` *(Protected)*

### Smart Virtual Library (`/api/library/*`)
- `POST /api/library/upload` *(Protected, `multipart/form-data`)*
  - Form field `file`: unlocked `.pdf` file (max `MAX_PDF_SIZE_MB`, default 10 MB; max `MAX_PDF_PAGES`, default 200 pages)
  - Optional form field `title`: custom note title
  - Validates extension, MIME type, file size, `%PDF-` magic bytes, encryption, page count, and extractable text in memory — uploaded files are never written to disk or executed.
- `GET /api/library/notes?limit=50&offset=0` *(Protected)*

### FocusGuard (`/api/focus/*`)
- `POST /api/focus/sessions/start` *(Protected)* — Starts an active session.
- `POST /api/focus/sessions/{session_id}/end` *(Protected)* — Ends an active session. Body is optional:
  ```json
  { "duration": 1500 }
  ```
  (If omitted, elapsed time is computed server-side.)
- `POST /api/focus/sessions` *(Protected)* — Save a completed session directly:
  ```json
  { "duration": 1500 }
  ```
- `GET /api/focus/sessions?limit=50&offset=0` *(Protected)* — Returns session history plus `total_sessions`, `completed_sessions`, and `total_duration_seconds`.

---

## 7. Security Notes

- Passwords are hashed with **bcrypt** (salted). Plain-text passwords are never stored or returned.
- `.env`, SQLite `*.db` files, and `.venv/` are excluded via `.gitignore`.
- Never hardcode `JWT_SECRET_KEY` or `GEMINI_API_KEY` in source files.
- All user-specific resources filter strictly by `current_user.id`.
- Global exception handlers return clean JSON errors without exposing stack traces.
- Uploaded PDFs are processed strictly in memory via PyMuPDF and never executed.
