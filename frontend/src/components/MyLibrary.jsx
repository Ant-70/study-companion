import { useEffect, useMemo, useRef, useState } from "react";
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
  Upload,
  Trash2,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { libraryApi, notesApi } from "../services/api";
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
    authUser,
  } = useApp();

  const [filter, setFilter] = useState("All");
  const [uploadedNotes, setUploadedNotes] = useState([]);
  const [notesLoading, setNotesLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [noteActionId, setNoteActionId] = useState(null);
  const [libraryError, setLibraryError] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadTitle, setUploadTitle] = useState("");
  const [expandedIds, setExpandedIds] = useState({});
  const [expandedNotes, setExpandedNotes] = useState({});
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!authUser) return undefined;

    let cancelled = false;
    const loadNotes = async () => {
      await Promise.resolve();
      if (cancelled) return;
      setNotesLoading(true);
      setLibraryError("");

      try {
        const data = await libraryApi.listNotes({ limit: 100, offset: 0 });
        if (!cancelled) setUploadedNotes(data?.items || []);
      } catch (err) {
        if (!cancelled) {
          setLibraryError(err?.message || "Could not load your saved PDF notes.");
        }
      } finally {
        if (!cancelled) setNotesLoading(false);
      }
    };
    loadNotes();

    return () => {
      cancelled = true;
    };
  }, [authUser]);

  const refreshUploadedNotes = async () => {
    setNotesLoading(true);
    setLibraryError("");
    try {
      const data = await libraryApi.listNotes({ limit: 100, offset: 0 });
      setUploadedNotes(data?.items || []);
    } catch (err) {
      setLibraryError(err?.message || "Could not refresh your saved PDF notes.");
    } finally {
      setNotesLoading(false);
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] || null;
    setSelectedFile(file);
    setLibraryError("");
  };

  const handleUpload = async (event) => {
    event?.preventDefault();
    if (!selectedFile) {
      setLibraryError("Choose a PDF file to upload.");
      return;
    }

    if (!selectedFile.name.toLowerCase().endsWith(".pdf")) {
      setLibraryError("Invalid file type. Only PDF files are accepted.");
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setLibraryError("PDF file exceeds the maximum allowed size of 10 MB.");
      return;
    }

    setUploading(true);
    setLibraryError("");
    try {
      await libraryApi.uploadPdf({
        file: selectedFile,
        title: uploadTitle,
      });
      setSelectedFile(null);
      setUploadTitle("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      await refreshUploadedNotes();
    } catch (err) {
      setLibraryError(err?.message || "Could not upload and summarize this PDF.");
    } finally {
      setUploading(false);
    }
  };

  const toggleNoteDetails = async (note) => {
    const noteId = note.id;
    if (expandedIds[noteId]) {
      setExpandedIds((prev) => ({ ...prev, [noteId]: false }));
      return;
    }

    setNoteActionId(noteId);
    setLibraryError("");
    try {
      const fullNote = await notesApi.get(noteId);
      setExpandedNotes((prev) => ({ ...prev, [noteId]: fullNote }));
      setExpandedIds((prev) => ({ ...prev, [noteId]: true }));
    } catch (err) {
      setLibraryError(err?.message || "Could not open this saved note.");
    } finally {
      setNoteActionId(null);
    }
  };

  const deleteNote = async (noteId) => {
    setNoteActionId(noteId);
    setLibraryError("");
    try {
      await notesApi.delete(noteId);
      setExpandedIds((prev) => ({ ...prev, [noteId]: false }));
      setExpandedNotes((prev) => {
        const next = { ...prev };
        delete next[noteId];
        return next;
      });
      await refreshUploadedNotes();
    } catch (err) {
      setLibraryError(err?.message || "Could not delete this saved note.");
    } finally {
      setNoteActionId(null);
    }
  };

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

      <section className="uploaded-notes-panel notebook-card" aria-label="Uploaded PDF notes">
        <div className="uploaded-notes-heading">
          <div>
            <span className="page-intro-eyebrow">your PDF notes</span>
            <h2>Saved study documents</h2>
          </div>
          <button
            type="button"
            className="library-upload-btn"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? <Loader2 size={14} className="spin-icon" /> : <Upload size={14} />}
            <span>{uploading ? "Summarizing..." : "Upload PDF"}</span>
          </button>
        </div>

        <form className="library-upload-form" onSubmit={handleUpload}>
          <input
            ref={fileInputRef}
            className="library-file-input"
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleFileChange}
          />
          <input
            className="library-title-input"
            type="text"
            value={uploadTitle}
            onChange={(event) => setUploadTitle(event.target.value)}
            placeholder="Optional PDF title"
            maxLength={255}
            disabled={uploading}
          />
          {selectedFile && (
            <span className="library-selected-file">
              <FileText size={13} />
              {selectedFile.name}
            </span>
          )}
          {selectedFile && (
            <button
              type="submit"
              className="library-upload-confirm"
              disabled={uploading}
            >
              {uploading ? <Loader2 size={13} className="spin-icon" /> : <Upload size={13} />}
              <span>{uploading ? "Processing" : "Summarize & save"}</span>
            </button>
          )}
        </form>

        {libraryError && (
          <div className="library-error-banner" role="alert">
            <AlertCircle size={15} />
            <span>{libraryError}</span>
          </div>
        )}

        {notesLoading ? (
          <div className="library-status-row" role="status" aria-live="polite">
            <Loader2 size={15} className="spin-icon" />
            <span>Loading saved PDF notes...</span>
          </div>
        ) : uploadedNotes.length === 0 ? (
          <p className="uploaded-notes-empty">
            No PDF notes saved yet. Upload a text-readable PDF to create a Gemini summary.
          </p>
        ) : (
          <div className="uploaded-notes-grid">
            {uploadedNotes.map((note) => {
              const isExpanded = !!expandedIds[note.id];
              const detail = expandedNotes[note.id] || note;
              const isDeleting = noteActionId === note.id;

              return (
                <article className="uploaded-note-card" key={note.id}>
                  <div className="uploaded-note-top">
                    <span className="lib-icon">
                      <FileText size={16} />
                    </span>
                    <div className="uploaded-note-title">
                      <h3>{note.title}</h3>
                      {note.source_filename && (
                        <span>{note.source_filename}</span>
                      )}
                    </div>
                  </div>

                  <p className="uploaded-note-summary">
                    {note.summary}
                  </p>

                  {isExpanded && (
                    <div className="uploaded-note-detail">
                      <span className="hand-note">full saved summary</span>
                      <p>{detail.summary}</p>
                      {detail.original_text && (
                        <>
                          <span className="hand-note">extracted text</span>
                          <p className="uploaded-original-text">{detail.original_text}</p>
                        </>
                      )}
                    </div>
                  )}

                  <div className="uploaded-note-actions">
                    <button
                      type="button"
                      className="uploaded-note-view"
                      onClick={() => toggleNoteDetails(note)}
                      disabled={isDeleting}
                    >
                      {noteActionId === note.id ? (
                        <Loader2 size={13} className="spin-icon" />
                      ) : isExpanded ? (
                        <EyeOff size={13} />
                      ) : (
                        <Eye size={13} />
                      )}
                      <span>{isExpanded ? "Hide" : "View"}</span>
                    </button>
                    <button
                      type="button"
                      className="uploaded-note-delete"
                      onClick={() => deleteNote(note.id)}
                      disabled={isDeleting}
                    >
                      {isDeleting ? (
                        <Loader2 size={13} className="spin-icon" />
                      ) : (
                        <Trash2 size={13} />
                      )}
                      <span>Delete</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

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
