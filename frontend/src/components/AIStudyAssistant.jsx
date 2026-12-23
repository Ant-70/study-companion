import { useState, useRef, useEffect } from "react";
import {
  Send,
  Sparkles,
  BookOpen,
  Briefcase,
  BarChart3,
  Brain,
  ChevronDown,
  ChevronUp,
  Bookmark,
  BookmarkCheck,
  RotateCcw,
  ArrowUpRight,
  GitBranch,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { AGENT_META, DASHBOARD_SHORTCUT_PROMPTS } from "../data/mockData";
import AgentSelector from "./AgentSelector";
import { BunnyMascot, PaperclipDoodle } from "./NotebookDoodles";
import "./AIStudyAssistant.css";

function formatInline(text) {
  const tokens = text.split(/(\*\*.*?\*\*|`.*?`)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith("**") && token.endsWith("**")) {
      return <strong key={idx}>{token.slice(2, -2)}</strong>;
    }
    if (token.startsWith("`") && token.endsWith("`")) {
      return (
        <code className="chat-inline-code" key={idx}>
          {token.slice(1, -1)}
        </code>
      );
    }
    return token;
  });
}

function MessageParagraphs({ blocks }) {
  return (
    <div className="chat-prose">
      {blocks.map((block, i) => {
        if (block.includes("\n• ") || block.startsWith("• ")) {
          const lines = block.split("\n").map((l) => l.replace(/^•\s*/, "").trim()).filter(Boolean);
          return (
            <ul key={i}>
              {lines.map((line, j) => (
                <li key={j}>{formatInline(line)}</li>
              ))}
            </ul>
          );
        }
        return <p key={i}>{formatInline(block)}</p>;
      })}
    </div>
  );
}

function AgentIcon({ id, size = 12 }) {
  if (id === "learning") return <BookOpen size={size} />;
  if (id === "career") return <Briefcase size={size} />;
  if (id === "skill") return <BarChart3 size={size} />;
  if (id === "memory") return <Brain size={size} />;
  if (id === "orchestrator" || id === "auto") return <GitBranch size={size} />;
  return <Sparkles size={size} />;
}

function AIStudyAssistant() {
  const {
    messages,
    selectedAgentMode,
    setSelectedAgentMode,
    isOrchestrating,
    activeRun,
    sendChatMessage,
    startNewChat,
    isStudyAssistantLoading,
    chatHistoryLoading,
    chatError,
    library,
    toggleSaveResource,
    setActivePage,
    profile,
  } = useApp();

  const [input, setInput] = useState("");
  const [expandedIds, setExpandedIds] = useState({});
  const threadEndRef = useRef(null);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isOrchestrating]);

  const toggleExpanded = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (!input.trim() || isOrchestrating || isStudyAssistantLoading) return;
    sendChatMessage(input, selectedAgentMode, false);
    setInput("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const isResourceSaved = (res) =>
    library.some((item) => (item.id === res.id || item.title === res.title) && item.saved);

  return (
    <div className="ai-assistant-page fade-in">
      {/* Top connection strip */}
      <div className="ai-topbar">
        <div className="ai-connected-agents">
          <span className="ai-connected-label hand-note">connected team:</span>
          {["orchestrator", "learning", "career", "skill", "memory"].map((id) => (
            <span key={id} className={`agent-pill ${AGENT_META[id].tone}`}>
              <AgentIcon id={id} size={11} />
              {AGENT_META[id].shortName}
            </span>
          ))}
        </div>

        <button
          type="button"
          className="ai-reset-btn"
          onClick={startNewChat}
          title="Start a fresh chat"
        >
          <RotateCcw size={14} />
          <span>New chat</span>
        </button>
      </div>

      {/* Main Notebook Chat Sheet */}
      <div className="ai-chat-container notebook-card">
        <PaperclipDoodle side="right" />

        {/* Conversation Thread */}
        <div className="ai-thread">
          {chatHistoryLoading && (
            <div className="chat-status-row" role="status" aria-live="polite">
              <Loader2 size={16} className="spin-icon" />
              <span>Loading your chat history...</span>
            </div>
          )}

          {chatError && (
            <div className="chat-error-banner" role="alert">
              <AlertCircle size={16} />
              <span>{chatError}</span>
            </div>
          )}

          {messages.map((msg) => {
            if (msg.role === "user") {
              const modeInfo = AGENT_META[msg.mode] || AGENT_META.auto;
              return (
                <div className="chat-row user-row" key={msg.id}>
                  <div className="chat-bubble user-bubble">
                    <div className="user-bubble-meta">
                      <span className={`agent-pill ${modeInfo.tone}`}>
                        <AgentIcon id={modeInfo.id} size={10} />
                        {modeInfo.id === "auto" ? "Auto Mode" : modeInfo.name}
                      </span>
                      <span className="chat-time">{msg.timestamp}</span>
                    </div>
                    <p>{msg.text}</p>
                  </div>
                </div>
              );
            }

            const expanded = !!expandedIds[msg.id];
            const involved = msg.involvedAgents || ["orchestrator", "learning", "memory"];

            return (
              <div className="chat-row assistant-row" key={msg.id}>
                <div className="assistant-avatar" aria-hidden="true">
                  <BunnyMascot size={40} />
                </div>

                <div className="chat-bubble assistant-bubble">
                  {/* Agent involvement row */}
                  <div className="assistant-meta-bar">
                    <div className="assistant-agent-chips">
                      {involved.map((agentId) => (
                        <span
                          key={agentId}
                          className={`agent-pill ${AGENT_META[agentId]?.tone || "auto"}`}
                        >
                          <AgentIcon id={agentId} size={11} />
                          {AGENT_META[agentId]?.shortName || agentId}
                        </span>
                      ))}
                    </div>
                    <span className="chat-time">{msg.timestamp}</span>
                  </div>

                  {/* Synthesized Answer */}
                  <MessageParagraphs blocks={msg.content || []} />

                  {/* Saveable Learning Agent Resources */}
                  {msg.resources && msg.resources.length > 0 && (
                    <div className="chat-resources-box">
                      <span className="chat-resources-label hand-note">
                        recommended resources to keep
                      </span>
                      <div className="chat-resources-list">
                        {msg.resources.map((res) => {
                          const saved = isResourceSaved(res);
                          return (
                            <div className="chat-resource-card" key={res.id}>
                              <div className="chat-resource-info">
                                <span className="chat-resource-type">
                                  {res.type} · {res.duration}
                                </span>
                                <h4>{res.title}</h4>
                                <p>{res.summary}</p>
                              </div>
                              <button
                                type="button"
                                className={`save-res-btn ${saved ? "saved" : ""}`}
                                onClick={() => toggleSaveResource(res)}
                              >
                                {saved ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
                                <span>{saved ? "Saved" : "Save"}</span>
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Collapsible Orchestrator Breakdown */}
                  {profile.showOrchestrationNotes && msg.orchestratorNote && (
                    <div className="orchestration-trace">
                      <button
                        type="button"
                        className="trace-toggle-btn"
                        onClick={() => toggleExpanded(msg.id)}
                      >
                        <GitBranch size={13} />
                        <span>
                          {expanded ? "Hide" : "Show"} orchestration breakdown (
                          {msg.agentFindings?.length || 0} specialized{" "}
                          {msg.agentFindings?.length === 1 ? "agent" : "agents"})
                        </span>
                        {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </button>

                      {expanded && (
                        <div className="trace-panel">
                          <p className="trace-plan">
                            <strong>Orchestrator:</strong> {msg.orchestratorNote}
                          </p>

                          {msg.agentFindings && (
                            <div className="trace-findings">
                              {msg.agentFindings.map((item) => (
                                <div className="trace-finding-row" key={item.agent}>
                                  <span
                                    className={`agent-pill ${
                                      AGENT_META[item.agent]?.tone || "auto"
                                    }`}
                                  >
                                    {AGENT_META[item.agent]?.shortName}
                                  </span>
                                  <span>{item.text}</span>
                                </div>
                              ))}
                            </div>
                          )}

                          {msg.memoryUsed && msg.memoryUsed.length > 0 && (
                            <div className="trace-memory">
                              <span className="trace-memory-label">Memory consulted:</span>
                              {msg.memoryUsed.map((m) => (
                                <span key={m} className="trace-memory-chip">
                                  {m}
                                </span>
                              ))}
                            </div>
                          )}

                          <button
                            type="button"
                            className="trace-activity-link"
                            onClick={() => setActivePage("Agent Activity")}
                          >
                            Inspect full run in Agent Activity
                            <ArrowUpRight size={13} />
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {isStudyAssistantLoading && (
            <div className="chat-row assistant-row" role="status" aria-live="polite">
              <div className="assistant-avatar" aria-hidden="true">
                <BunnyMascot size={40} />
              </div>
              <div className="chat-bubble orchestrating-bubble">
                <div className="orchestrating-head">
                  <Loader2 size={15} className="spin-icon" />
                  <span>Study Assistant is preparing a response...</span>
                </div>
              </div>
            </div>
          )}

          {/* Live Parallel Orchestration Indicator */}
          {isOrchestrating && activeRun && (
            <div className="chat-row assistant-row">
              <div className="assistant-avatar">
                <BunnyMascot size={40} />
              </div>
              <div className="chat-bubble orchestrating-bubble">
                <div className="orchestrating-head">
                  <Loader2 size={15} className="spin-icon" />
                  <span>
                    Orchestrator is coordinating{" "}
                    {activeRun.tasks.length === 1
                      ? "1 specialized agent"
                      : `${activeRun.tasks.length} agents in parallel`}
                    …
                  </span>
                </div>
                <p className="orchestrating-plan">{activeRun.orchestratorPlan}</p>
                <div className="orchestrating-tasks">
                  {activeRun.tasks.map((task) => (
                    <div className="orch-task-line" key={task.agent}>
                      <div className="orch-task-top">
                        <span className={`agent-pill ${AGENT_META[task.agent].tone}`}>
                          {AGENT_META[task.agent].shortName}
                        </span>
                        <span className="orch-task-title">{task.title}</span>
                        <span className="orch-task-pct">
                          {task.status === "completed" ? (
                            <CheckCircle2 size={13} />
                          ) : (
                            `${task.progress}%`
                          )}
                        </span>
                      </div>
                      <div className="orch-progress-track">
                        <div
                          className={`orch-progress-fill ${task.agent}`}
                          style={{ width: `${task.progress}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div ref={threadEndRef} />
        </div>

        {/* Bottom Prompt Composer */}
        <div className="ai-composer-dock">
          {/* Quick suggestion chips */}
          <div className="ai-quick-prompts">
            {DASHBOARD_SHORTCUT_PROMPTS.map((item) => (
              <button
                type="button"
                key={item.label}
                className="quick-prompt-chip"
                onClick={() => {
                  setSelectedAgentMode(item.mode);
                  setInput(item.prompt);
                }}
              >
                {item.label}
              </button>
            ))}
          </div>

          <form className="ai-composer-box" onSubmit={handleSubmit}>
            <div className="composer-selector-row">
              <span className="composer-label">Ask using:</span>
              <AgentSelector
                value={selectedAgentMode}
                onChange={setSelectedAgentMode}
                compact
              />
            </div>

            <div className="ai-input-area">
              <textarea
                placeholder={
                  selectedAgentMode === "auto"
                    ? "Ask anything — the Orchestrator will choose the right agents..."
                    : `Ask the ${AGENT_META[selectedAgentMode].name} directly...`
                }
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={2}
                disabled={isStudyAssistantLoading}
              />

              <button
                type="submit"
                className="ai-send-btn"
                disabled={!input.trim() || isOrchestrating || isStudyAssistantLoading}
                aria-label="Send message"
              >
                {isOrchestrating || isStudyAssistantLoading ? (
                  <Loader2 size={17} className="spin-icon" />
                ) : (
                  <Send size={17} />
                )}
              </button>
            </div>
          </form>

          <p className="ai-input-note">
            Answers are generated by the connected EduSphere AI backend ·{" "}
            <button
              type="button"
              className="inline-link-btn"
              onClick={() => setActivePage("Agent Activity")}
            >
              Agent Activity
            </button>{" "}
            in real time.
          </p>
        </div>
      </div>
    </div>
  );
}

export default AIStudyAssistant;
