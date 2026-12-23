# EduSphere AI — Unified Backend & AI Service

This repository merges **Member 2 (FastAPI Backend & SQLite Database)** and **Member 3 (Gemini AI Agents & Pydantic Service)** into one working application.

## Project Structure

```text
EduSphere-AI-MERGED/
├── backend/                  # Member 2 FastAPI app, SQLAlchemy models, routers, tests
├── ai_service/               # Member 3 Study Assistant, Notes Summarizer, Exam Practice agents
├── docs/
│   ├── MEMBER2_API_INTEGRATION.md
│   ├── EDUSPHERE_COMPLETE_AUDIT.md
│   └── INTEGRATION_PROGRESS.md
├── examples/                 # Standalone AI service demo
├── tests/                    # Member 3 AI service unit tests
├── .env.example
├── .gitignore
├── requirements.txt
└── README.md
```

## Windows PowerShell Setup & Run

```powershell
cd C:\Users\khush\.gemini\antigravity\scratch\EduSphere-AI-MERGED
.\.venv\Scripts\Activate.ps1

# Optional: configure .env (leave GEMINI_API_KEY empty for mock mode)
Copy-Item .env.example .env

# Run AI service tests (16 tests)
python -m pytest tests -v

# Run backend + AI integration tests (13 tests)
cd backend
python -m pytest tests -v

# Start the unified FastAPI server (Swagger UI at http://127.0.0.1:8000/docs)
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```
