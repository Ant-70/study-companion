import { useState } from "react";
import { ArrowLeft, Mail, Lock, Eye, EyeOff, AlertCircle, Sparkles } from "lucide-react";
import { useApp } from "../context/AppContext";
import {
  BunnyMascot,
  PaperclipDoodle,
  TapeStrip,
  MiniStarsDoodle,
  PaperPlaneDoodle,
  PottedPlantDoodle,
} from "./NotebookDoodles";
import "./AuthPage.css";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function AuthPage() {
  const { authMode, setAuthMode, loginUser, signupUser, setView } = useApp();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");

  const isSignup = authMode === "signup";

  const switchMode = (nextMode) => {
    setAuthMode(nextMode);
    setErrors({});
    setFormError("");
    setConfirmPassword("");
  };

  const validate = () => {
    const nextErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      nextErrors.email = "Please enter your email address.";
    } else if (!EMAIL_RE.test(trimmedEmail)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!password) {
      nextErrors.password = "Please enter your password.";
    } else if (isSignup && password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters long.";
    }

    if (isSignup) {
      if (!confirmPassword) {
        nextErrors.confirmPassword = "Please confirm your password.";
      } else if (confirmPassword !== password) {
        nextErrors.confirmPassword = "Passwords do not match.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError("");

    if (!validate()) return;

    const result = isSignup
      ? signupUser(email.trim(), password)
      : loginUser(email.trim(), password);

    if (!result.ok) {
      setFormError(result.error);
    }
  };

  const fillDemo = () => {
    setAuthMode("login");
    setEmail("ananya@luumy.app");
    setPassword("study123");
    setErrors({});
    setFormError("");
  };

  return (
    <div className="auth-shell">
      {/* Subtle floating notebook doodles */}
      <PaperPlaneDoodle className="auth-doodle-plane" />
      <MiniStarsDoodle className="auth-doodle-stars" />
      <PottedPlantDoodle className="auth-doodle-plant" size={78} />

      <div className="auth-topbar">
        <button
          type="button"
          className="auth-back-btn"
          onClick={() => setView("landing")}
        >
          <ArrowLeft size={16} />
          <span>Back to home</span>
        </button>
      </div>

      <div className="auth-center">
        <div className="auth-card notebook-card fade-in">
          <TapeStrip />
          <PaperclipDoodle side="right" />

          {/* Logo & Mascot Header */}
          <div className="auth-brand">
            <div className="auth-mascot-ring">
              <BunnyMascot size={74} />
            </div>
            <h1 className="auth-logo-text">luumy</h1>
            <p className="auth-subtitle hand-note">
              {isSignup
                ? "start your calm study notebook"
                : "welcome back to your notebook"}
            </p>
          </div>

          {/* Login / Sign up Toggle */}
          <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={!isSignup}
              className={`auth-tab ${!isSignup ? "active" : ""}`}
              onClick={() => switchMode("login")}
            >
              Log in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isSignup}
              className={`auth-tab ${isSignup ? "active" : ""}`}
              onClick={() => switchMode("signup")}
            >
              Sign up
            </button>
          </div>

          {/* Form Error Banner */}
          {formError && (
            <div className="auth-error-banner" role="alert">
              <AlertCircle size={16} />
              <span>{formError}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {/* Email */}
            <label className="auth-field">
              <span>Email</span>
              <div className={`auth-input-wrap ${errors.email ? "has-error" : ""}`}>
                <Mail size={16} />
                <input
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((p) => ({ ...p, email: "" }));
                    if (formError) setFormError("");
                  }}
                />
              </div>
              {errors.email && (
                <small className="auth-field-error">{errors.email}</small>
              )}
            </label>

            {/* Password */}
            <label className="auth-field">
              <span>Password</span>
              <div className={`auth-input-wrap ${errors.password ? "has-error" : ""}`}>
                <Lock size={16} />
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  placeholder={isSignup ? "At least 6 characters" : "Enter your password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((p) => ({ ...p, password: "" }));
                    if (formError) setFormError("");
                  }}
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.password && (
                <small className="auth-field-error">{errors.password}</small>
              )}
            </label>

            {/* Confirm Password (Sign up ONLY) */}
            {isSignup && (
              <label className="auth-field">
                <span>Confirm password</span>
                <div
                  className={`auth-input-wrap ${
                    errors.confirmPassword ? "has-error" : ""
                  }`}
                >
                  <Lock size={16} />
                  <input
                    type={showConfirm ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (errors.confirmPassword) {
                        setErrors((p) => ({ ...p, confirmPassword: "" }));
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    onClick={() => setShowConfirm((v) => !v)}
                    aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                  >
                    {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <small className="auth-field-error">{errors.confirmPassword}</small>
                )}
              </label>
            )}

            <button type="submit" className="auth-submit-btn">
              <Sparkles size={15} />
              <span>{isSignup ? "Create luumy account" : "Open my notebook"}</span>
            </button>
          </form>

          {/* Demo hint on login */}
          {!isSignup ? (
            <div className="auth-demo-note">
              <span>Want to preview right away?</span>
              <button type="button" onClick={fillDemo}>
                Fill demo account
              </button>
              <small>ananya@luumy.app · study123</small>
            </div>
          ) : (
            <p className="auth-switch-hint">
              Already have an account?{" "}
              <button type="button" onClick={() => switchMode("login")}>
                Log in
              </button>
            </p>
          )}
        </div>
      </div>

      <footer className="auth-footer">
        <span>© 2026 luumy · Your calm AI study notebook</span>
      </footer>
    </div>
  );
}

export default AuthPage;
