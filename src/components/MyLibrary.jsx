import { useState, useMemo } from "react";
import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  FileCode2,
  FileText,
  GraduationCap,
  CheckCircle2,
  Clock3,
  MessageCircle,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { PaperclipDoodle } from "./NotebookDoodles";
import "./MyLibrary.css";

const FILTERS = [
  "All",
  "Saved",
  "Recommended",
  "Course",
  "Tutorial",
  "Documentation",
  "Article",
];

function typeIcon(type) {
  if (type === "Course") return GraduationCap;
  if (type === "Tutorial") return FileCode2;
  if (type === "Documentation") return FileText;
  return BookOpen;
}

const STATUS_META = {
  not_started: { label: "To read", className: "todo" },
  in_progress: { label: "In progress", className: "progress" },
  completed: { label: "Completed", className: "done" },
};

function MyLibrary() {
  const {
    library,
    toggleSaveResource,
    cycleResourceStatus,
    searchQuery,
    setActivePage,
  } = useApp();

  const [filter, setFilter] = useState("All");

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return library.filter((item) => {
      if (filter === "Saved" && !item.saved) return false;
      if (filter === "Recommended" && item.origin !== "recommended") return false;
      if (["Course", "Tutorial", "Documentation", "Article"].includes(filter) && item.type !== filter) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.skillTag.toLowerCase().includes(q) ||
        item.source.toLowerCase().includes(q)
      );
    });
  }, [library, filter, searchQuery]);

  const savedCount = library.filter((i) => i.saved).length;
  const completedCount = library.filter((i) => i.status === "completed").length;

  return (
    <div className="library-page fade-in">
      <div className="page-intro">
        <div>
          <span className="page-intro-eyebrow">curated reading shelf</span>
          <h1>My Library</h1>
          <p>
            Courses, tutorials, documentation, and articles recommended by your Learning
            Agent or saved directly from AI conversations.
          </p>
        </div>

        <div className="library-stats">
          <span className="lib-stat-pill">
            <BookmarkCheck size={14} /> {savedCount} saved
          </span>
          <span className="lib-stat-pill done">
            <CheckCircle2 size={14} /> {completedCount} finished
          </span>
        </div>
      </div>

      {/* Filter pills */}
      <div className="library-filters">
        {FILTERS.map((f) => (
          <button
            type="button"
            key={f}
            className={`lib-filter-btn ${filter === f ? "active" : ""}`}
            onClick={() => setFilter(f)}
          >
            {f === "Course"
              ? "Courses"
              : f === "Tutorial"
              ? "Tutorials"
              : f === "Article"
              ? "Articles"
              : f}
          </button>
        ))}
      </div>

      {/* Resource Grid */}
      {filtered.length === 0 ? (
        <div className="library-empty notebook-card">
          <span className="hand-note">nothing on this shelf yet</span>
          <p>
            Try another filter, or ask the AI Assistant to recommend fresh resources for
            your current goal.
          </p>
          <button
            type="button"
            className="section-link-btn"
            onClick={() => setActivePage("AI Assistant")}
          >
            <MessageCircle size={14} />
            Ask AI Assistant
          </button>
        </div>
      ) : (
        <div className="library-grid">
          {filtered.map((item, idx) => {
            const Icon = typeIcon(item.type);
            const status = STATUS_META[item.status] || STATUS_META.not_started;

            return (
              <article className="lib-card notebook-card" key={item.id}>
                {idx === 0 && <PaperclipDoodle side="right" />}

                <div className="lib-card-top">
                  <div className="lib-type-wrap">
                    <span className="lib-icon">
                      <Icon size={16} />
                    </span>
                    <span className="lib-type">{item.type}</span>
                  </div>

                  <button
                    type="button"
                    className={`lib-save-btn ${item.saved ? "saved" : ""}`}
                    onClick={() => toggleSaveResource(item)}
                    title={item.saved ? "Remove from saved" : "Save resource"}
                  >
                    {item.saved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
                  </button>
                </div>

                <h3>{item.title}</h3>
                <p className="lib-summary">{item.summary}</p>

                {item.note && (
                  <p className="lib-note hand-note">“{item.note}”</p>
                )}

                <div className="lib-meta-row">
                  <span className="lib-source">{item.source}</span>
                  <span className="lib-dot">·</span>
                  <span className="lib-duration">
                    <Clock3 size={11} />
                    {item.duration}
                  </span>
                </div>

                <div className="lib-card-footer">
                  <span className="lib-origin-tag">
                    {item.recommendedBy || (item.origin === "recommended" ? "Learning Agent" : "Saved from AI Chat")}
                  </span>

                  <button
                    type="button"
                    className={`lib-status-btn ${status.className}`}
                    onClick={() => cycleResourceStatus(item.id)}
                    title="Click to update reading progress"
                  >
                    {status.label}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default MyLibrary;
