import { useState } from "react";
import { CheckCircle2, Circle, Clock3, Plus, Target, Sparkles } from "lucide-react";
import { useApp } from "../context/AppContext";
import { PaperclipDoodle, TapeStrip } from "./NotebookDoodles";
import "./MyRoadmap.css";

function MyRoadmap() {
  const {
    profile,
    roadmapPhases,
    roadmapProgress,
    completedTasksCount,
    allRoadmapTasks,
    toggleRoadmapTask,
    addRoadmapTask,
    sendChatMessage,
  } = useApp();

  const [addingPhaseId, setAddingPhaseId] = useState(null);
  const [newTitle, setNewTitle] = useState("");
  const [newSubject, setNewSubject] = useState("");
  const [newDuration, setNewDuration] = useState("1h");

  const handleAddSubmit = (e, phaseId) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addRoadmapTask(phaseId, {
      title: newTitle.trim(),
      subject: newSubject.trim() || "Applied AI",
      duration: newDuration.trim() || "1h",
      due: "Upcoming",
    });
    setNewTitle("");
    setNewSubject("");
    setNewDuration("1h");
    setAddingPhaseId(null);
  };

  return (
    <div className="roadmap-page fade-in">
      <div className="page-intro">
        <div>
          <span className="page-intro-eyebrow">your learning pathway</span>
          <h1>My Roadmap</h1>
          <p>
            Step-by-step milestones toward becoming a{" "}
            <strong>{profile.careerGoal}</strong>. Check off items as you go — your
            Dashboard updates automatically.
          </p>
        </div>

        <button
          type="button"
          className="roadmap-ask-btn"
          onClick={() =>
            sendChatMessage(
              `Review my ${profile.careerGoal} roadmap progress (${roadmapProgress}%) and suggest the best next milestone.`,
              "auto",
              true
            )
          }
        >
          <Sparkles size={15} />
          <span>Ask AI to adjust plan</span>
        </button>
      </div>

      {/* Overall Summary Card */}
      <div className="roadmap-summary-card notebook-card">
        <TapeStrip />
        <div className="rm-summary-left">
          <span className="goal-badge">
            <Target size={13} />
            {profile.careerGoal} · {profile.targetTimeline}
          </span>
          <p>{profile.careerSummary}</p>
        </div>
        <div className="rm-summary-right">
          <div className="rm-pct-wrap">
            <strong>{roadmapProgress}%</strong>
            <span>
              {completedTasksCount} of {allRoadmapTasks.length} completed
            </span>
          </div>
          <div className="goal-progress-bar">
            <div
              className="goal-progress-fill"
              style={{ width: `${roadmapProgress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Phased Timeline */}
      <div className="roadmap-phases">
        {roadmapPhases.map((phase, idx) => {
          const done = phase.tasks.filter((t) => t.completed).length;
          const pct = phase.tasks.length ? Math.round((done / phase.tasks.length) * 100) : 0;

          return (
            <section className="phase-card notebook-card" key={phase.id}>
              {idx === 1 && <PaperclipDoodle side="right" />}

              <div className="phase-header">
                <div>
                  <div className="phase-eyebrow-row">
                    <span className="phase-tag">{phase.phaseLabel}</span>
                    <span className="phase-timeline hand-note">{phase.timeline}</span>
                  </div>
                  <h2>{phase.title}</h2>
                  <p>{phase.focus}</p>
                </div>

                <div className="phase-progress-chip">
                  <span>{pct}%</span>
                  <small>
                    {done}/{phase.tasks.length}
                  </small>
                </div>
              </div>

              <div className="phase-task-list">
                {phase.tasks.map((task) => (
                  <button
                    type="button"
                    key={task.id}
                    className={`phase-task-row ${task.completed ? "completed" : ""}`}
                    onClick={() => toggleRoadmapTask(task.id)}
                  >
                    <span className="phase-check">
                      {task.completed ? (
                        <CheckCircle2 size={19} className="checked" />
                      ) : (
                        <Circle size={19} />
                      )}
                    </span>

                    <div className="phase-task-body">
                      <h4>{task.title}</h4>
                      <div className="phase-task-meta">
                        <span>{task.subject}</span>
                        <span>·</span>
                        <span className="meta-time">
                          <Clock3 size={11} />
                          {task.duration}
                        </span>
                      </div>
                    </div>

                    <span className={`phase-due ${task.completed ? "done" : ""}`}>
                      {task.completed ? "Done" : task.due}
                    </span>
                  </button>
                ))}
              </div>

              {addingPhaseId === phase.id ? (
                <form
                  className="add-task-form"
                  onSubmit={(e) => handleAddSubmit(e, phase.id)}
                >
                  <input
                    type="text"
                    placeholder="Milestone title..."
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    autoFocus
                  />
                  <input
                    type="text"
                    placeholder="Subject"
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                  />
                  <input
                    type="text"
                    placeholder="1h"
                    value={newDuration}
                    onChange={(e) => setNewDuration(e.target.value)}
                    className="dur-input"
                  />
                  <button type="submit" className="add-save-btn">
                    Add
                  </button>
                  <button
                    type="button"
                    className="add-cancel-btn"
                    onClick={() => setAddingPhaseId(null)}
                  >
                    Cancel
                  </button>
                </form>
              ) : (
                <button
                  type="button"
                  className="phase-add-btn"
                  onClick={() => setAddingPhaseId(phase.id)}
                >
                  <Plus size={14} />
                  <span>Add milestone</span>
                </button>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

export default MyRoadmap;
