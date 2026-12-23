# Member 2 FastAPI Integration Guide — EduSphere AI (`ai_service`)

This document explains how **Member 2 (Backend / FastAPI)** integrates **Member 3's AI service (`ai_service`)** into the EduSphere AI backend.

---

## 1. Setup & Import

Ensure `EduSphere-AI` (or the `ai_service` package) is on Python's `sys.path` / same repository root, and install the dependencies from `requirements.txt`:

```powershell
python -m pip install -r requirements.txt
```

Instantiate `EduSphereAIService` once at application startup (or via a FastAPI dependency):

```python
from ai_service import AIServiceError, EduSphereAIService

ai_service = EduSphereAIService()
```

### Mock Mode vs. Live Gemini Mode
- **No `GEMINI_API_KEY` in `.env` (or `USE_MOCK_AI=true`):** `ai_service.is_mock_mode` is `True`. All LLM-backed methods return deterministic mock responses with `"is_mock": true`.
- **`GEMINI_API_KEY` set in `.env` and `USE_MOCK_AI=false`:** Calls Google Gemini via `google-genai` and returns `"is_mock": false`.
- **Quiz evaluation (`evaluate_exam_answers`):** Always runs deterministic Python grading (`"is_mock": false`).

---

## 2. Service Methods & Endpoint Mapping

| Feature | Suggested FastAPI Route | Service Method | Request Schema | Response Schema | Possible Errors |
|---|---|---|---|---|---|
| 1. AI Study Assistant | `POST /ai/study-assistant` | `ai_service.ask_study_assistant(payload)` | `StudyQuestionRequest` | `StudyAnswerResponse` | `422` (Pydantic), `502` (`AIServiceError`) |
| 2. Notes Summarization | `POST /ai/summarize-notes` | `ai_service.summarize_notes(payload)` | `NotesSummaryRequest` | `NotesSummaryResponse` | `422` (Pydantic), `502` (`AIServiceError`) |
| 3. Exam Practice (Generate) | `POST /ai/exam/generate` | `ai_service.generate_exam_mcqs(payload)` | `MCQGenerationRequest` | `MCQGenerationResponse` | `422` (Pydantic), `502` (`AIServiceError`) |
| 3. Exam Practice (Evaluate) | `POST /ai/exam/evaluate` | `ai_service.evaluate_exam_answers(payload)` | `QuizEvaluationRequest` | `QuizEvaluationResponse` | `422` (Pydantic), `400` (`ValueError`) |

> **Important for Notes Summarization:** `ai_service` accepts **extracted plain text** (`pdf_text`), not raw PDF binary files. Member 2's upload endpoint should extract text from the PDF first (e.g. with `pypdf` or `pdfplumber`) and pass the extracted string in `NotesSummaryRequest.pdf_text`.

---

## 3. Request & Response Contracts

### 3.1 AI Study Assistant
**Request (`StudyQuestionRequest`):**
```json
{
  "question": "What is photosynthesis and why is it important?",
  "subject": "Biology",
  "grade_level": "high school"
}
```
- `question` (required): 3–2000 chars, non-whitespace.
- `subject` (optional): string or `null`, max 100 chars.
- `grade_level` (optional, default `"high school"`): 2–50 chars, non-whitespace.

**Response (`StudyAnswerResponse`):**
```json
{
  "question": "What is photosynthesis and why is it important?",
  "simple_explanation": "...",
  "step_by_step_answer": ["Step 1: ...", "Step 2: ..."],
  "key_takeaway": "...",
  "is_mock": true
}
```

### 3.2 Notes Summarization Agent
**Request (`NotesSummaryRequest`):**
```json
{
  "pdf_text": "Cellular respiration is the process by which cells break down glucose...",
  "topic_hint": "Cellular Respiration"
}
```
- `pdf_text` (required): 20–50000 chars (at least 20 non-whitespace chars).
- `topic_hint` (optional): string or `null`, max 120 chars.

**Response (`NotesSummaryResponse`):**
```json
{
  "summary": "...",
  "key_concepts": ["..."],
  "revision_notes": ["..."],
  "is_mock": true
}
```

### 3.3 Exam Practice Agent — Generate MCQs
**Request (`MCQGenerationRequest`):**
```json
{
  "topic": "Cellular Respiration",
  "num_questions": 2,
  "difficulty": "medium",
  "source_notes": null
}
```
- `topic` (required): 2–150 chars, non-whitespace.
- `num_questions` (optional, default `3`): integer `1..20`.
- `difficulty` (optional, default `"medium"`): `"easy" | "medium" | "hard"`.
- `source_notes` (optional): string or `null`, max 20000 chars.

**Response (`MCQGenerationResponse`):**
```json
{
  "topic": "Cellular Respiration",
  "difficulty": "medium",
  "questions": [
    {
      "question_id": "q1",
      "topic": "Cellular Respiration (Part 1)",
      "question": "...",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correct_option_index": 0,
      "explanation": "..."
    }
  ],
  "is_mock": true
}
```

### 3.4 Exam Practice Agent — Evaluate Submitted Answers
**Request (`QuizEvaluationRequest`):**
```json
{
  "questions": [
    {
      "question_id": "q1",
      "topic": "Cellular Respiration (Part 1)",
      "question": "...",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correct_option_index": 0,
      "explanation": "..."
    }
  ],
  "submitted_answers": [
    {
      "question_id": "q1",
      "selected_option_index": 0
    }
  ]
}
```
- Every `question_id` in `questions` must have a matching entry in `submitted_answers` (otherwise `ValueError` is raised).

**Response (`QuizEvaluationResponse`):**
```json
{
  "total_questions": 1,
  "correct_count": 1,
  "score_percentage": 100.0,
  "weak_topics": [],
  "topic_breakdown": {
    "Cellular Respiration (Part 1)": {"correct": 1, "total": 1}
  },
  "results": [
    {
      "question_id": "q1",
      "topic": "Cellular Respiration (Part 1)",
      "is_correct": true,
      "selected_option_index": 0,
      "correct_option_index": 0,
      "explanation": "..."
    }
  ],
  "study_recommendation": "Great work! You scored well across all tested topics. Try a harder difficulty next.",
  "is_mock": false
}
```

---

## 4. Drop-In FastAPI Router Example

Member 2 can copy this into a FastAPI router file (e.g. `app/routers/ai.py`):

```python
from fastapi import APIRouter, HTTPException

from ai_service import AIServiceError, EduSphereAIService
from ai_service.schemas import (
    MCQGenerationRequest,
    MCQGenerationResponse,
    NotesSummaryRequest,
    NotesSummaryResponse,
    QuizEvaluationRequest,
    QuizEvaluationResponse,
    StudyAnswerResponse,
    StudyQuestionRequest,
)

router = APIRouter(prefix="/ai", tags=["AI Service"])
ai_service = EduSphereAIService()


@router.get("/health")
def ai_health() -> dict[str, bool]:
    return {"ok": True, "mock_mode": ai_service.is_mock_mode}


@router.post("/study-assistant", response_model=StudyAnswerResponse)
def study_assistant(payload: StudyQuestionRequest) -> StudyAnswerResponse:
    try:
        return ai_service.ask_study_assistant(payload)
    except AIServiceError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@router.post("/summarize-notes", response_model=NotesSummaryResponse)
def summarize_notes(payload: NotesSummaryRequest) -> NotesSummaryResponse:
    try:
        return ai_service.summarize_notes(payload)
    except AIServiceError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@router.post("/exam/generate", response_model=MCQGenerationResponse)
def generate_mcqs(payload: MCQGenerationRequest) -> MCQGenerationResponse:
    try:
        return ai_service.generate_exam_mcqs(payload)
    except AIServiceError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@router.post("/exam/evaluate", response_model=QuizEvaluationResponse)
def evaluate_quiz(payload: QuizEvaluationRequest) -> QuizEvaluationResponse:
    try:
        return ai_service.evaluate_exam_answers(payload)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
```
