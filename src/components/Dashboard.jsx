import { useState } from "react";
import {
  Send,
  ArrowRight,
  Target,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Circle,
  Clock3,
  Sparkles,
  Activity,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { AGENT_META, DASHBOARD_SHORTCUT_PROMPTS } from "../data/mockData";
import AgentSelector from "./AgentSelector";
import StudyTip from "./StudyTip";
import {
  BunnyMascot,
  HandUnderline,
  MiniStarsDoodle,
  PaperclipDoodle,
  TapeStrip,
  CurvedArrowDoodle,
  SpiralRings,
  FlowerDoodle,
  PaperPlaneDoodle,
} from "./NotebookDoodles";
import "./Dashboard.css";

function Dashboard() {
  const {
    profile,
    selectedAgentMode,
    setSelectedAgentMode,
    sendChatMessage,
    setActivePage,
    roadmapProgress,
    completedTasksCount,
    allRoadmapTasks,
    toggleRoadmapTask,
    agentRuns,
    library,
    toggleSaveResource,
  } = useApp();

  const [prompt, setPrompt] = useState("");

  const firstName = profile.name.split(" ")[0] || "Student";
  const latestRun = agentRuns[0];
  const recommendedResources = library
    .filter((item) => item.origin === "recommended")
    .slice(0, 3);
  const upcomingMilestones = allRoadmapTasks
    .filter((t) => !t.completed)
    .slice(0, 4);

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (!prompt.trim()) return;
    sendChatMessage(prompt, selectedAgentMode, true);
    setPrompt("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="dashboard-page fade-in">
      {/* Welcoming AI-First Hero Notebook Card */}
      <section className="hero-notebook notebook-card">
        <TapeStrip />
        <div className="hero-header-row">
          <div className="hero-welcome-text">
            <div className="hero-eyebrow-wrap">
              <span className="hero-hand hand-note">hello again, {firstName.toLowerCase()}!</span>
              <MiniStarsDoodle />
            </div>
            <h2>
              What shall we work on{" "}
              <span className="underlined-word">
                today?
                <HandUnderline width={118} color="#9bc0d6" className="hero-underline" />
              </span>
            </h2>
            <p className="hero-sub">
              Talk to one central AI Assistant connected to your Orchestrator, Learning,
              Career, Skill Analysis, and Student Memory agents.
            </p>
          </div>

          <div className="hero-mascot-wrap">
            <div className="dash-speech-bubble hand-note">You&apos;ve got this!</div>
            <BunnyMascot size={118} />
          </div>
        </div>

        {/* Prominent Central AI Chat Input */}
        <form className="hero-chat-box" onSubmit={handleSubmit}>
          <div className="hero-chat-top">
            <span className="hero-selector-label">Choose agent:</span>
            <AgentSelector
              value={selectedAgentMode}
              onChange={setSelectedAgentMode}
              compact
            />
          </div>

          <div className="hero-input-row">
            <textarea
              rows={2}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                selectedAgentMode === "auto"
                  ? "Ask luumy anything — plan your week, check skill gaps, find tutorials, or prep for internships..."
                  : `Ask your ${AGENT_META[selectedAgentMode].name} directly...`
              }
            />
            <button
              type="submit"
              className="hero-send-btn"
              disabled={!prompt.trim()}
            >
              <span>Ask AI</span>
              <Send size={15} />
            </button>
          </div>
        </form>

        {/* Quick starter prompts */}
        <div className="hero-prompt-row">
          <CurvedArrowDoodle className="hero-arrow-doodle" />
          <span className="hero-prompt-label hand-note">try asking:</span>
          {DASHBOARD_SHORTCUT_PROMPTS.map((item) => (
            <button
              type="button"
              key={item.label}
              className="hero-chip"
              onClick={() => sendChatMessage(item.prompt, item.mode, true)}
            >
              <Sparkles size={12} />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Row 1: Current Career Goal & Roadmap Progress + Recent Agent Activity */}
      <div className="dashboard-grid">
        {/* Current Career Goal & Roadmap Progress (adapts ContinueLearning) */}
        <section className="dash-section">
          <div className="section-heading">
            <div>
              <h2>Current Career Goal</h2>
              <p>Your active pathway and roadmap progress</p>
            </div>
            <button
              type="button"
              className="section-link-btn"
              onClick={() => setActivePage("My Roadmap")}
            >
              Open Roadmap
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="goal-card notebook-card">
            <PaperclipDoodle side="right" />
            <div className="goal-top">
              <span className="goal-badge">
                <Target size={14} />
                {profile.targetTimeline} target
              </span>
              <span className="goal-hand hand-note">keep going!</span>
            </div>

            <h3>{profile.careerGoal}</h3>
            <p className="goal-summary">{profile.careerSummary}</p>

            <div className="goal-progress-meta">
              <span>Roadmap progress</span>
              <strong>
                {roadmapProgress}% ({completedTasksCount}/{allRoadmapTasks.length} milestones)
              </strong>
            </div>

            <div className="goal-progress-bar">
              <div
                className="goal-progress-fill"
                style={{ width: `${roadmapProgress}%` }}
              />
            </div>

            <div className="goal-stats-strip">
              <div className="goal-stat-mini">
                <span className="stat-num">{profile.streakDays}d</span>
                <span className="stat-label">Study streak</span>
              </div>
              <div className="goal-stat-mini">
                <span className="stat-num">
                  {Math.floor(profile.todayStudyMinutes / 60)}h{" "}
                  {profile.todayStudyMinutes % 60}m
                </span>
                <span className="stat-label">Focused today</span>
              </div>
              <div className="goal-stat-mini">
                <span className="stat-num">{library.filter((r) => r.saved).length}</span>
                <span className="stat-label">Saved resources</span>
              </div>
            </div>
          </div>
        </section>

        {/* Recent Agent Activity Snapshot */}
        <section className="dash-section">
          <div className="section-heading">
            <div>
              <h2>Recent Agent Activity</h2>
              <p>Latest behind-the-scenes coordination</p>
            </div>
            <button
              type="button"
              className="section-link-btn"
              onClick={() => setActivePage("Agent Activity")}
            >
              View details
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="recent-activity-card notebook-card">
            {latestRun && (
              <>
                <div className="recent-run-top">
                  <span className={`agent-pill ${latestRun.status === "running" ? "learning" : "skill"}`}>
                    <Activity size={11} />
                    {latestRun.status === "running" ? "Running in parallel" : "Completed"}
                  </span>
                  <span className="recent-run-time">{latestRun.timestamp}</span>
                </div>

                <p className="recent-run-query">“{latestRun.query}”</p>

                <div className="recent-run-tasks">
                  {latestRun.tasks.map((task) => (
                    <div className="recent-task-item" key={task.agent}>
                      <span className={`agent-pill ${AGENT_META[task.agent].tone}`}>
                        {AGENT_META[task.agent].shortName}
                      </span>
                      <p>{task.finding}</p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      </div>

      {/* Row 2: Upcoming Milestones + Recommended Learning Resources */}
      <div className="dashboard-grid secondary-grid">
        {/* Upcoming Milestones (interactive checklist inspired by StudyPlan) */}
        <section className="dash-section">
          <div className="section-heading">
            <div>
              <h2>Upcoming Milestones</h2>
              <p>Check off steps to update your roadmap live</p>
            </div>
            <button
              type="button"
              className="section-link-btn"
              onClick={() => setActivePage("My Roadmap")}
            >
              Full plan
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="milestones-card notebook-card notebook-card-ruled spiral-card">
            <SpiralRings count={4} />
            <PaperclipDoodle side="right" />
            <FlowerDoodle size={34} className="milestones-flower" />
            {upcomingMilestones.length === 0 ? (
              <div className="empty-mini-note">
                <span className="hand-note">all caught up!</span>
                <p>You completed every milestone on your current roadmap.</p>
              </div>
            ) : (
              upcomingMilestones.map((task) => (
                <button
                  type="button"
                  className="milestone-row"
                  key={task.id}
                  onClick={() => toggleRoadmapTask(task.id)}
                >
                  <span className="milestone-check">
                    {task.completed ? (
                      <CheckCircle2 size={19} className="checked" />
                    ) : (
                      <Circle size={19} />
                    )}
                  </span>
                  <div className="milestone-details">
                    <h4>{task.title}</h4>
                    <div className="milestone-meta">
                      <span>{task.subject}</span>
                      <span>·</span>
                      <span className="meta-time">
                        <Clock3 size={11} />
                        {task.duration}
                      </span>
                    </div>
                  </div>
                  <span className="milestone-due">{task.due}</span>
                </button>
              ))
            )}
          </div>
        </section>

        {/* Recommended Learning Resources */}
        <section className="dash-section">
          <div className="section-heading">
            <div>
              <h2>Recommended Resources</h2>
              <p>Picked by your Learning & Career Agents</p>
            </div>
            <button
              type="button"
              className="section-link-btn"
              onClick={() => setActivePage("My Library")}
            >
              My Library
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="rec-list">
            {recommendedResources.map((res) => (
              <div className="rec-card notebook-card" key={res.id}>
                <div className="rec-card-body">
                  <div className="rec-card-meta">
                    <span className="rec-type">{res.type}</span>
                    <span>· {res.duration}</span>
                  </div>
                  <h4>{res.title}</h4>
                  <p>{res.note || res.summary}</p>
                </div>
                <button
                  type="button"
                  className={`rec-save-btn ${res.saved ? "saved" : ""}`}
                  onClick={() => toggleSaveResource(res)}
                  title={res.saved ? "Saved in My Library" : "Save to My Library"}
                >
                  {res.saved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Adapted StudyTip pinned reminder note */}
      <div className="dashboard-bottom-row">
        <StudyTip />
        <PaperPlaneDoodle className="dash-paper-plane" />
      </div>
    </div>
  );
}

export default Dashboard;
