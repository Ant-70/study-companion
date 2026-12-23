import { useState } from "react";
import { Brain, Plus, Trash2, BarChart3, Sparkles } from "lucide-react";
import { useApp } from "../context/AppContext";
import WeeklyProgress from "./WeeklyProgress";
import { PaperclipDoodle } from "./NotebookDoodles";
import "./ProgressMemory.css";

const CATEGORIES = ["Goal", "Strength", "Skill Gap", "Preference", "Schedule"];

function ProgressMemory() {
  const {
    skills,
    memories,
    addMemory,
    deleteMemory,
    roadmapProgress,
    profile,
    sendChatMessage,
  } = useApp();

  const [showForm, setShowForm] = useState(false);
  const [category, setCategory] = useState("Preference");
  const [label, setLabel] = useState("");
  const [value, setValue] = useState("");

  const handleAddMemory = (e) => {
    e.preventDefault();
    if (!label.trim() || !value.trim()) return;
    addMemory(category, label.trim(), value.trim());
    setLabel("");
    setValue("");
    setShowForm(false);
  };

  return (
    <div className="pm-page fade-in">
      <div className="page-intro">
        <div>
          <span className="page-intro-eyebrow">progress & persistent context</span>
          <h1>My Progress & Memory</h1>
          <p>
            Track your study consistency, skill readiness, and the Student Memory System
            notes that help every AI agent personalize its answers.
          </p>
        </div>

        <button
          type="button"
          className="roadmap-ask-btn"
          onClick={() =>
            sendChatMessage(
              "Analyze my skill levels and tell me what to focus on next week.",
              "skill",
              true
            )
          }
        >
          <Sparkles size={15} />
          <span>Run skill check</span>
        </button>
      </div>

      {/* Row 1: Reused WeeklyProgress + Skill Readiness Snapshot */}
      <div className="dashboard-grid pm-top-grid">
        <WeeklyProgress />

        <section className="pm-skills-section">
          <div className="section-heading">
            <div>
              <h2>Skill Readiness</h2>
              <p>Latest snapshot from Skill Analysis Agent</p>
            </div>
            <span className="agent-pill skill">
              <BarChart3 size={11} />
              {roadmapProgress}% roadmap
            </span>
          </div>

          <div className="skills-card notebook-card">
            {skills.map((skill) => {
              const isGap = skill.level < 55;
              return (
                <div className="skill-row" key={skill.name}>
                  <div className="skill-row-top">
                    <span className="skill-name">{skill.name}</span>
                    <span className={`skill-pct ${isGap ? "gap" : ""}`}>
                      {skill.level}% <small>/ {skill.target}%</small>
                    </span>
                  </div>
                  <div className="skill-track">
                    <div
                      className={`skill-fill ${isGap ? "gap" : ""}`}
                      style={{ width: `${skill.level}%` }}
                    />
                  </div>
                </div>
              );
            })}
            <p className="skills-note hand-note">
              focus on {profile.careerGoal.toLowerCase()} evals & RAG this week
            </p>
          </div>
        </section>
      </div>

      {/* Student Memory System */}
      <section className="memory-section">
        <div className="section-heading">
          <div>
            <h2>Student Memory System</h2>
            <p>Facts, preferences, and goals remembered by your AI Assistant</p>
          </div>

          <button
            type="button"
            className="mem-add-toggle"
            onClick={() => setShowForm((v) => !v)}
          >
            <Plus size={14} />
            <span>{showForm ? "Close" : "Add memory note"}</span>
          </button>
        </div>

        {showForm && (
          <form className="mem-form notebook-card" onSubmit={handleAddMemory}>
            <div className="mem-form-row">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.map((c) => (
                  <option value={c} key={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Short label (e.g., Preferred project stack)"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
              />
            </div>
            <textarea
              rows={2}
              placeholder="Write what EduSphere AI should remember about you..."
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
            <div className="mem-form-actions">
              <button type="submit" className="add-save-btn">
                Save memory
              </button>
            </div>
          </form>
        )}

        <div className="memory-grid">
          {memories.map((mem, idx) => (
            <article className="mem-card notebook-card" key={mem.id}>
              {idx === 0 && <PaperclipDoodle side="right" />}

              <div className="mem-card-top">
                <span className="agent-pill memory">
                  <Brain size={11} />
                  {mem.category}
                </span>

                <button
                  type="button"
                  className="mem-del-btn"
                  onClick={() => deleteMemory(mem.id)}
                  title="Forget this memory note"
                  aria-label="Remove memory"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              <h3>{mem.label}</h3>
              <p className="mem-value">{mem.value}</p>

              <div className="mem-meta">
                <span>{mem.source}</span>
                <span>· {mem.updatedAt}</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export default ProgressMemory;
