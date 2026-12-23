/**
 * EduSphere AI Backend API Client
 * Connects Member 1's React frontend to Member 2's FastAPI backend (http://127.0.0.1:8000/api).
 * All endpoints, payloads, and response shapes are aligned with backend/app/routers/* and backend/app/schemas/*.
 */

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, "") || "http://127.0.0.1:8000/api";

const TOKEN_STORAGE_KEY = "edusphere_access_token";

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function clearStoredToken() {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export class ApiError extends Error {
  constructor(message, status = 0, errors = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

function formatErrorMessage(payload, status) {
  if (!payload) {
    return `Request failed with status ${status}`;
  }
  if (Array.isArray(payload.errors) && payload.errors.length > 0) {
    return payload.errors
      .map((err) => {
        const field = err.field ? err.field.replace(/^body\./, "") : "";
        return field ? `${field}: ${err.message}` : err.message;
      })
      .join(" | ");
  }
  if (typeof payload.detail === "string" && payload.detail.trim()) {
    return payload.detail;
  }
  if (Array.isArray(payload.detail)) {
    return payload.detail.map((item) => item.msg || JSON.stringify(item)).join(" | ");
  }
  return `Request failed with status ${status}`;
}

async function request(path, options = {}) {
  const {
    method = "GET",
    body = undefined,
    isFormData = false,
    requiresAuth = true,
    headers: customHeaders = {},
  } = options;

  const headers = { ...customHeaders };
  if (!isFormData && body !== undefined && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  if (requiresAuth) {
    const token = getStoredToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
    });
  } catch (err) {
    if (err instanceof TypeError) {
      throw new ApiError(
        `Could not reach the EduSphere AI server. Check that the backend is running at ${API_BASE_URL}.`,
        0
      );
    }
    throw new ApiError("Network request failed. Please try again.", 0);
  }

  if (response.status === 204) {
    return null;
  }

  let data;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    data = await response.json().catch(() => null);
  } else {
    const text = await response.text().catch(() => "");
    data = text ? { detail: text } : null;
  }

  if (!response.ok) {
    if (response.status === 401 && requiresAuth && typeof unauthorizedHandler === "function") {
      unauthorizedHandler();
    }
    throw new ApiError(
      formatErrorMessage(data, response.status),
      response.status,
      data?.errors || null
    );
  }

  return data;
}

// --- Authentication (/api/auth/*) ---

export const authApi = {
  register({ name, email, password }) {
    return request("/auth/register", {
      method: "POST",
      body: { name, email, password },
      requiresAuth: false,
    });
  },

  login({ email, password }) {
    return request("/auth/login", {
      method: "POST",
      body: { email, password },
      requiresAuth: false,
    });
  },

  me() {
    return request("/auth/me", { method: "GET" });
  },
};

// --- AI Study Assistant & Chat History (/api/ai/study-assistant, /api/chat/history) ---

export const studyAssistantApi = {
  ask({ question, context = null, subject = null, grade_level = "high school" }) {
    return request("/ai/study-assistant", {
      method: "POST",
      body: { question, context, subject, grade_level },
    });
  },

  getHistory({ limit = 50, offset = 0 } = {}) {
    const params = new URLSearchParams({
      limit: String(limit),
      offset: String(offset),
    });
    return request(`/chat/history?${params.toString()}`, { method: "GET" });
  },

  deleteHistoryItem(chatId) {
    return request(`/chat/history/${chatId}`, { method: "DELETE" });
  },
};

// --- Notes & Summarization (/api/ai/summarize-notes, /api/notes) ---

export const notesApi = {
  summarize({ title, text }) {
    return request("/ai/summarize-notes", {
      method: "POST",
      body: { title, text },
    });
  },

  list({ limit = 50, offset = 0 } = {}) {
    const params = new URLSearchParams({
      limit: String(limit),
      offset: String(offset),
    });
    return request(`/notes?${params.toString()}`, { method: "GET" });
  },

  get(noteId) {
    return request(`/notes/${noteId}`, { method: "GET" });
  },

  delete(noteId) {
    return request(`/notes/${noteId}`, { method: "DELETE" });
  },
};

// --- Smart Virtual Library PDF Upload (/api/library/*) ---

export const libraryApi = {
  uploadPdf({ file, title = "" }) {
    const formData = new FormData();
    formData.append("file", file);
    if (title && title.trim()) {
      formData.append("title", title.trim());
    }
    return request("/library/upload", {
      method: "POST",
      body: formData,
      isFormData: true,
    });
  },

  listNotes({ limit = 50, offset = 0 } = {}) {
    const params = new URLSearchParams({
      limit: String(limit),
      offset: String(offset),
    });
    return request(`/library/notes?${params.toString()}`, { method: "GET" });
  },
};

// --- Exam Practice & Evaluation (/api/ai/exam/*, /api/exams/attempts) ---

export const examApi = {
  generate({ topic, num_questions = 5, difficulty = "medium", source_notes = null }) {
    return request("/ai/exam/generate", {
      method: "POST",
      body: { topic, num_questions, difficulty, source_notes },
    });
  },

  evaluate({ topic, questions, answers }) {
    return request("/ai/exam/evaluate", {
      method: "POST",
      body: { topic, questions, answers },
    });
  },

  listAttempts({ limit = 50, offset = 0 } = {}) {
    const params = new URLSearchParams({
      limit: String(limit),
      offset: String(offset),
    });
    return request(`/exams/attempts?${params.toString()}`, { method: "GET" });
  },
};

// --- FocusGuard Study Sessions (/api/focus/sessions*) ---

export const focusApi = {
  startSession() {
    return request("/focus/sessions/start", { method: "POST" });
  },

  endSession(sessionId, duration = null) {
    const body = duration === null ? undefined : { duration };
    return request(`/focus/sessions/${sessionId}/end`, {
      method: "POST",
      body,
    });
  },

  createSession({ duration, session_date = null }) {
    return request("/focus/sessions", {
      method: "POST",
      body: session_date ? { duration, session_date } : { duration },
    });
  },

  listSessions({ limit = 50, offset = 0 } = {}) {
    const params = new URLSearchParams({
      limit: String(limit),
      offset: String(offset),
    });
    return request(`/focus/sessions?${params.toString()}`, { method: "GET" });
  },
};

export { API_BASE_URL };
