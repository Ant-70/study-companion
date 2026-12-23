import { useState } from "react";
import {
  Activity,
  CheckCircle2,
  Loader2,
  GitBranch,
  Brain,
  MessageCircle,
  Clock3,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { AGENT_META } from "../data/mockData";
import { PaperclipDoodle } from "./NotebookDoodles";
import "./AgentActivity.css";

function AgentActivity() {
  const { agentRuns, isOrchestrating, setActivePage } = useApp();
  const [selectedRunId, setSelectedRunId] = useState(null);

  const focusedRun =
    agentRuns.find((r) => r.id === selectedRunId) || agentRuns[0] || null;

  const activeTasksCount = agentRuns
    .flatMap((r) => r.tasks)
    .filter((t) => t.status === "running").length;

  const completedTasksTotal = agentRuns
    .flatMap((r) => r.tasks)
    .filter((t) => t.status === "completed").length;

  return (
    <div className="activity-page fade-in">
      <div className="page-intro">
        <div>
          <span className="page-intro-eyebrow">read-only orchestration monitor</span>
          <h1>Agent Activity</h1>
          <p>
            Inspect active agent tasks, parallel execution progress, findings, and how
            the Orchestrator combines results. To talk with agents, use the central{" "}
            <button
              type="button"
              className="inline-link-btn"
              onClick={() => setActivePage("AI Assistant")}
            >
              AI Assistant
            </button>
            .
          </p>
        </div>

        <button
          type="button"
          className="activity-goto-chat-btn"
          onClick={() => setActivePage("AI Assistant")}
        >
          <MessageCircle size={15} />
          <span>Open AI Assistant</span>
        </button>
      </div>

      {/* Live Status Summary Strip */}
      <div className="activity-kpi-row">
        <div className="act-kpi notebook-card">
          <span className="act-kpi-label">Execution Mode</span>
          <strong className="act-kpi-val">
            {isOrchestrating ? "Parallel Active" : "Idle · Ready"}
          </strong>
          <small>
            {isOrchestrating
              ? `${activeTasksCount} task(s) running right now`
              : "Listening for next AI Assistant prompt"}
          </small>
        </div>

        <div className="act-kpi notebook-card">
          <span className="act-kpi-label">Orchestration Runs</span>
          <strong className="act-kpi-val">{agentRuns.length}</strong>
          <small>Logged in this notebook session</small>
        </div>

        <div className="act-kpi notebook-card">
          <span className="act-kpi-label">Completed Agent Tasks</span>
          <strong className="act-kpi-val">{completedTasksTotal}</strong>
          <small>Across Learning, Career & Skill agents</small>
        </div>
      </div>

      {/* Main Split: Selected Run Detail + History List */}
      <div className="activity-layout">
        {/* Detailed Orchestration Card */}
        {focusedRun && (
          <section className="run-detail notebook-card">
            <PaperclipDoodle side="right" />

            <div className="run-detail-header">
              <div className="run-status-row">
                <span
                  className={`agent-pill ${
                    focusedRun.status === "running" ? "learning" : "skill"
                  }`}
                >
                  {focusedRun.status === "running" ? (
                    <Loader2 size={11} className="spin-icon" />
                  ) : (
                    <CheckCircle2 size={11} />
                  )}
                  {focusedRun.status === "running" ? "Parallel execution active" : "Completed"}
                </span>
                <span className="agent-pill orchestrator">
                  {focusedRun.mode === "auto"
                    ? "Auto Orchestration"
                    : `Direct: ${AGENT_META[focusedRun.mode]?.shortName}`}
                </span>
                <span className="run-timestamp">
                  <Clock3 size={11} />
                  {focusedRun.timestamp}
                </span>
              </div>

              <h2>“{focusedRun.query}”</h2>
            </div>

            {/* Orchestrator Coordination Plan */}
            <div className="run-block">
              <div className="run-block-title">
                <GitBranch size={15} />
                <h3>Orchestrator Coordination</h3>
              </div>
              <p className="run-plan-text">{focusedRun.orchestratorPlan}</p>

              {focusedRun.memoryReferenced && focusedRun.memoryReferenced.length > 0 && (
                <div className="run-memory-row">
                  <Brain size={13} />
                  <span>Memory consulted:</span>
                  {focusedRun.memoryReferenced.map((m) => (
                    <span key={m} className="trace-memory-chip">
                      {m}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Individual Agent Parallel Tasks & Findings */}
            <div className="run-block">
              <div className="run-block-title">
                <Activity size={15} />
                <h3>Parallel Agent Execution & Findings</h3>
              </div>

              <div className="agent-task-cards">
                {focusedRun.tasks.map((task) => {
                  const info = AGENT_META[task.agent] || AGENT_META.learning;
                  return (
                    <div className="agent-task-card" key={task.agent}>
                      <div className="atc-top">
                        <div className="atc-title-wrap">
                          <span className={`agent-pill ${info.tone}`}>{info.name}</span>
                          <h4>{task.title}</h4>
                        </div>
                        <span className={`atc-status ${task.status}`}>
                          {task.status === "completed" ? (
                            <>
                              <CheckCircle2 size={13} /> 100%
                            </>
                          ) : (
                            <>
                              <Loader2 size={13} className="spin-icon" /> {task.progress}%
                            </>
                          )}
                        </span>
                      </div>

                      <div className="orch-progress-track">
                        <div
                          className={`orch-progress-fill ${task.agent}`}
                          style={{ width: `${task.progress}%` }}
                        />
                      </div>

                      <p className="atc-finding">
                        <strong>Finding:</strong>{" "}
                        {task.status === "completed"
                          ? task.finding
                          : "Analyzing student context and preparing structured output…"}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Combined Result */}
            <div className="run-combined-box">
              <span className="hand-note combined-eyebrow">combined result</span>
              <p>{focusedRun.combinedResult}</p>
            </div>
          </section>
        )}

        {/* Recent Runs Selector List */}
        <aside className="run-history notebook-card">
          <div className="run-history-header">
            <h3>Recent Runs</h3>
            <span>{agentRuns.length} logged</span>
          </div>

          <div className="run-history-list">
            {agentRuns.map((run) => {
              const isSelected = focusedRun && run.id === focusedRun.id;
              return (
                <button
                  type="button"
                  key={run.id}
                  className={`run-history-item ${isSelected ? "selected" : ""}`}
                  onClick={() => setSelectedRunId(run.id)}
                >
                  <div className="rhi-top">
                    <span className={`rhi-dot ${run.status}`} />
                    <span className="rhi-time">{run.timestamp}</span>
                  </div>
                  <p>{run.query}</p>
                  <div className="rhi-agents">
                    {run.selectedAgents.map((a) => (
                      <span key={a} className={`agent-pill ${AGENT_META[a]?.tone || "auto"}`}>
                        {AGENT_META[a]?.shortName}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default AgentActivity;
