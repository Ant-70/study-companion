import { useState } from "react";
import { LogIn, UserPlus, AlertCircle, Loader2, Lock, Mail, User } from "lucide-react";
import { useApp } from "../context/AppContext";
import {
  BunnyMascot,
  HandUnderline,
  MiniStarsDoodle,
  PaperclipDoodle,
  TapeStrip,
} from "./NotebookDoodles";
import "./AuthPage.css";

function validateRegister({ name, email, password }) {
  const trimmedName = name.trim();
  if (trimmedName.length < 2) {
    return "Please enter your full name (at least 2 characters).";
  }
  const trimmedEmail = email.trim();
  if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    return "Please enter a valid email address.";
  }
  if (password.length < 8 || password.length > 72) {
    return "Password must be between 8 and 72 characters.";
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Password must include at least one letter and one number.";
  }
  return "";
}

function validateLogin({ email, password }) {
  const trimmedEmail = email.trim();
  if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    return "Please enter a valid email address.";
  }
  if (!password) {
    return "Please enter your password.";
  }
  return "";
}

function AuthPage({ initialMode = "login" }) {
  const { login, register } = useApp();
  const [mode, setMode] = useState(initialMode === "signup" ? "register" : "login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const validationError =
      mode === "register"
        ? validateRegister({ name, email, password })
        : validateLogin({ email, password });

    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "register") {
        await register({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
        });
      } else {
        await login({
          email: email.trim().toLowerCase(),
          password,
        });
      }
    } catch (err) {
      setError(err?.message || "Authentication failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page fade-in">
      <div className="auth-shell">
        <div className="auth-hero-panel notebook-card">
          <TapeStrip />
          <div className="auth-eyebrow-row">
            <span className="hand-note auth-hand-note">edusphere ai · study notebook</span>
            <MiniStarsDoodle />
          </div>

          <h1 className="auth-title">
            Your calm, connected{" "}
            <span className="underlined-word">
              study desk
              <HandUnderline width={132} color="#9bc0d6" className="hero-underline" />
            </span>
          </h1>

          <p className="auth-subtitle">
            Sign in to sync your AI Study Assistant conversations, saved notes &amp; PDF
            summaries, practice exams, and FocusGuard sessions.
          </p>

          <div className="auth-mascot-box">
            <BunnyMascot size={118} />
            <div className="auth-mascot-notes">
              <span className="hand-note">what&apos;s inside:</span>
              <ul>
                <li>Gemini-powered Study Assistant &amp; chat history</li>
                <li>Smart Virtual Library with PDF summarization</li>
                <li>Practice MCQ exams &amp; FocusGuard timer</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="auth-card notebook-card">
          <PaperclipDoodle side="right" />

          <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              className={`auth-tab ${mode === "login" ? "active" : ""}`}
              onClick={() => switchMode("login")}
            >
              <LogIn size={15} />
              <span>Sign In</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "register"}
              className={`auth-tab ${mode === "register" ? "active" : ""}`}
              onClick={() => switchMode("register")}
            >
              <UserPlus size={15} />
              <span>Create Account</span>
            </button>
          </div>

          <div className="auth-card-header">
            <h2>{mode === "login" ? "Welcome back" : "Open a new notebook"}</h2>
            <p>
              {mode === "login"
                ? "Enter your email and password to continue studying."
                : "Create your student account to save progress with JWT security."}
            </p>
          </div>

          {error && (
            <div className="auth-error-banner" role="alert">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {mode === "register" && (
              <label className="auth-field">
                <span>Full Name</span>
                <div className="auth-input-wrap">
                  <User size={16} />
                  <input
                    type="text"
                    placeholder="e.g., Aarav Sharma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                    disabled={submitting}
                    required
                  />
                </div>
              </label>
            )}

            <label className="auth-field">
              <span>Email Address</span>
              <div className="auth-input-wrap">
                <Mail size={16} />
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  disabled={submitting}
                  required
                />
              </div>
            </label>

            <label className="auth-field">
              <span>Password</span>
              <div className="auth-input-wrap">
                <Lock size={16} />
                <input
                  type="password"
                  placeholder={
                    mode === "register"
                      ? "At least 8 chars with a letter & number"
                      : "Enter your password"
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={mode === "register" ? "new-password" : "current-password"}
                  disabled={submitting}
                  required
                />
              </div>
            </label>

            <button type="submit" className="auth-submit-btn" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 size={16} className="spin-icon" />
                  <span>{mode === "login" ? "Signing in..." : "Creating account..."}</span>
                </>
              ) : mode === "login" ? (
                <>
                  <LogIn size={16} />
                  <span>Sign In to Notebook</span>
                </>
              ) : (
                <>
                  <UserPlus size={16} />
                  <span>Create Account</span>
                </>
              )}
            </button>
          </form>

          <p className="auth-switch-hint">
            {mode === "login" ? (
              <>
                New to EduSphere AI?{" "}
                <button type="button" onClick={() => switchMode("register")}>
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have a notebook?{" "}
                <button type="button" onClick={() => switchMode("login")}>
                  Sign in instead
                </button>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}

export default AuthPage;
