import { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import {
  INITIAL_PROFILE,
  INITIAL_ROADMAP_PHASES,
  INITIAL_LIBRARY,
  INITIAL_MEMORIES,
  INITIAL_SKILLS,
  INITIAL_AGENT_RUNS,
  INITIAL_MESSAGES,
} from "../data/mockData";
import { planOrchestration } from "../services/agentOrchestrator";

const STORAGE_KEY = "luumy_ai_notebook_v2";
const ACCOUNTS_KEY = "luumy_accounts_v1";
const SESSION_KEY = "luumy_session_v1";

const DEFAULT_ACCOUNTS = [
  {
    email: "ananya@luumy.app",
    password: "study123",
    name: "Ananya",
  },
];

const AppContext = createContext(null);

function loadJson(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function loadPersistedState() {
  return loadJson(STORAGE_KEY, null);
}

function loadAccounts() {
  const saved = loadJson(ACCOUNTS_KEY, null);
  if (Array.isArray(saved) && saved.length > 0) return saved;
  return DEFAULT_ACCOUNTS;
}

function formatNameFromEmail(email) {
  const raw = (email.split("@")[0] || "Student").replace(/[._-]+/g, " ").trim();
  return raw
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function formatTimeNow() {
  const d = new Date();
  return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export function AppProvider({ children }) {
  const [accounts, setAccounts] = useState(() => loadAccounts());
  const [authUser, setAuthUser] = useState(() => loadJson(SESSION_KEY, null));
  const [view, setView] = useState(() => (loadJson(SESSION_KEY, null) ? "app" : "landing"));
  const [authMode, setAuthMode] = useState("login");

  const [activePage, setActivePage] = useState("Dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [profile, setProfile] = useState(
    () => loadPersistedState()?.profile || INITIAL_PROFILE
  );
  const [roadmapPhases, setRoadmapPhases] = useState(
    () => loadPersistedState()?.roadmapPhases || INITIAL_ROADMAP_PHASES
  );
  const [library, setLibrary] = useState(
    () => loadPersistedState()?.library || INITIAL_LIBRARY
  );
  const [memories, setMemories] = useState(
    () => loadPersistedState()?.memories || INITIAL_MEMORIES
  );
  const [skills] = useState(INITIAL_SKILLS);
  const [agentRuns, setAgentRuns] = useState(
    () => loadPersistedState()?.agentRuns || INITIAL_AGENT_RUNS
  );
  const [messages, setMessages] = useState(
    () => loadPersistedState()?.messages || INITIAL_MESSAGES
  );
  const [selectedAgentMode, setSelectedAgentMode] = useState(
    () => loadPersistedState()?.profile?.defaultAgentMode || "auto"
  );
  const [isOrchestrating, setIsOrchestrating] = useState(false);
  const [activeRunId, setActiveRunId] = useState(null);
  const [toast, setToast] = useState(null);

  const timersRef = useRef([]);

  // Persist user data locally
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          profile,
          roadmapPhases,
          library,
          memories,
          agentRuns: agentRuns.slice(0, 12),
          messages: messages.slice(-30),
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [profile, roadmapPhases, library, memories, agentRuns, messages]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((id) => clearTimeout(id));
    };
  }, []);

  const showToast = useCallback((text) => {
    setToast(text);
    const id = setTimeout(() => {
      setToast((prev) => (prev === text ? null : prev));
    }, 2600);
    timersRef.current.push(id);
  }, []);

  // Auth helpers (frontend-only localStorage accounts)
  const openAuth = useCallback((mode = "login") => {
    setAuthMode(mode);
    setView("auth");
  }, []);

  const loginUser = useCallback(
    (rawEmail, password) => {
      const email = rawEmail.trim().toLowerCase();
      const account = accounts.find((a) => a.email.toLowerCase() === email);
      if (!account) {
        return {
          ok: false,
          error: "No account found for this email. Switch to Sign up to create one.",
        };
      }
      if (account.password !== password) {
        return {
          ok: false,
          error: "Incorrect password. Please check your password and try again.",
        };
      }
      const session = { email: account.email, name: account.name };
      setAuthUser(session);
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      setProfile((prev) => ({
        ...prev,
        name: account.name,
        avatarInitial: account.name.charAt(0).toUpperCase(),
      }));
      setView("app");
      setActivePage("Dashboard");
      showToast(`Welcome back, ${account.name}!`);
      return { ok: true };
    },
    [accounts, showToast]
  );

  const signupUser = useCallback(
    (rawEmail, password) => {
      const email = rawEmail.trim().toLowerCase();
      const exists = accounts.some((a) => a.email.toLowerCase() === email);
      if (exists) {
        return {
          ok: false,
          error: "An account with this email already exists. Try logging in instead.",
        };
      }
      const displayName = formatNameFromEmail(email);
      const newAccount = { email, password, name: displayName };
      const updated = [...accounts, newAccount];
      setAccounts(updated);
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(updated));

      const session = { email, name: displayName };
      setAuthUser(session);
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      setProfile((prev) => ({
        ...prev,
        name: displayName,
        avatarInitial: displayName.charAt(0).toUpperCase(),
      }));
      setView("app");
      setActivePage("Dashboard");
      showToast(`Welcome to luumy, ${displayName}!`);
      return { ok: true };
    },
    [accounts, showToast]
  );

  const logoutUser = useCallback(() => {
    setAuthUser(null);
    localStorage.removeItem(SESSION_KEY);
    setView("landing");
    showToast("Signed out of luumy");
  }, [showToast]);

  // Derived roadmap progress
  const allRoadmapTasks = roadmapPhases.flatMap((phase) => phase.tasks);
  const completedTasksCount = allRoadmapTasks.filter((t) => t.completed).length;
  const roadmapProgress = allRoadmapTasks.length
    ? Math.round((completedTasksCount / allRoadmapTasks.length) * 100)
    : 0;

  const toggleRoadmapTask = useCallback((taskId) => {
    setRoadmapPhases((prev) =>
      prev.map((phase) => ({
        ...phase,
        tasks: phase.tasks.map((task) =>
          task.id === taskId ? { ...task, completed: !task.completed } : task
        ),
      }))
    );
  }, []);

  const addRoadmapTask = useCallback(
    (phaseId, newTask) => {
      setRoadmapPhases((prev) =>
        prev.map((phase) =>
          phase.id === phaseId
            ? {
                ...phase,
                tasks: [
                  ...phase.tasks,
                  {
                    id: `rm-${Date.now()}`,
                    title: newTask.title,
                    subject: newTask.subject || "Self-Study",
                    due: newTask.due || "This week",
                    duration: newTask.duration || "1h",
                    completed: false,
                    today: !!newTask.today,
                  },
                ],
              }
            : phase
        )
      );
      showToast("Added milestone to My Roadmap");
    },
    [showToast]
  );

  // Library actions
  const toggleSaveResource = useCallback(
    (resource) => {
      setLibrary((prev) => {
        const exists = prev.find((item) => item.id === resource.id || item.title === resource.title);
        if (exists) {
          const nextSaved = !exists.saved;
          showToast(nextSaved ? "Saved to My Library" : "Removed from saved");
          return prev.map((item) =>
            item.id === exists.id ? { ...item, saved: nextSaved } : item
          );
        }
        showToast("Saved to My Library");
        return [
          {
            id: resource.id || `res-${Date.now()}`,
            title: resource.title,
            type: resource.type || "Article",
            source: resource.source || "AI Assistant",
            duration: resource.duration || "20 min read",
            skillTag: resource.skillTag || "Applied AI",
            origin: "saved",
            saved: true,
            status: "not_started",
            summary: resource.summary || "Saved directly from a luumy AI conversation.",
            recommendedBy: "Saved from AI Chat",
            note: "Added during conversation.",
          },
          ...prev,
        ];
      });
    },
    [showToast]
  );

  const cycleResourceStatus = useCallback((resourceId) => {
    const nextOrder = {
      not_started: "in_progress",
      in_progress: "completed",
      completed: "not_started",
    };
    setLibrary((prev) =>
      prev.map((item) =>
        item.id === resourceId
          ? { ...item, status: nextOrder[item.status] || "in_progress" }
          : item
      )
    );
  }, []);

  // Memory actions
  const addMemory = useCallback(
    (category, label, value) => {
      setMemories((prev) => [
        {
          id: `mem-${Date.now()}`,
          category,
          label,
          value,
          updatedAt: "Just now",
          source: "Added by Student",
        },
        ...prev,
      ]);
      showToast("Saved to Student Memory");
    },
    [showToast]
  );

  const deleteMemory = useCallback(
    (id) => {
      setMemories((prev) => prev.filter((item) => item.id !== id));
      showToast("Removed memory note");
    },
    [showToast]
  );

  const updateProfile = useCallback(
    (updates) => {
      setProfile((prev) => {
        const next = { ...prev, ...updates };
        if (updates.name && updates.name.trim()) {
          next.avatarInitial = updates.name.trim().charAt(0).toUpperCase();
        }
        return next;
      });
      if (updates.defaultAgentMode) {
        setSelectedAgentMode(updates.defaultAgentMode);
      }
      showToast("Preferences saved");
    },
    [showToast]
  );

  // Send a prompt to the central AI Assistant with simulated Orchestrator & parallel execution
  const sendChatMessage = useCallback(
    (rawText, modeOverride = null, navigateToAssistant = false) => {
      const text = rawText.trim();
      if (!text || isOrchestrating) return;

      const mode = modeOverride || selectedAgentMode || "auto";
      if (modeOverride) {
        setSelectedAgentMode(modeOverride);
      }
      if (navigateToAssistant) {
        setActivePage("AI Assistant");
      }

      const timestamp = `Today, ${formatTimeNow()}`;
      const userMsg = {
        id: `msg-u-${Date.now()}`,
        role: "user",
        text,
        mode,
        timestamp,
      };

      const plan = planOrchestration(text, mode, profile, memories);
      const runId = `run-${Date.now()}`;

      const newRun = {
        id: runId,
        query: text,
        mode,
        timestamp,
        status: "running",
        selectedAgents: plan.selectedAgents,
        memoryReferenced: plan.memoryReferenced,
        orchestratorPlan: plan.orchestratorPlan,
        tasks: plan.tasks.map((t) => ({ ...t, progress: 15, status: "running" })),
        combinedResult: "Coordinating agent outputs in parallel…",
      };

      setMessages((prev) => [...prev, userMsg]);
      setAgentRuns((prev) => [newRun, ...prev]);
      setIsOrchestrating(true);
      setActiveRunId(runId);

      // Simulate phased parallel progress across active agents
      const t1 = setTimeout(() => {
        setAgentRuns((prev) =>
          prev.map((run) =>
            run.id === runId
              ? {
                  ...run,
                  tasks: run.tasks.map((task, idx) => ({
                    ...task,
                    progress: Math.min(92, 42 + idx * 14),
                    status: "running",
                  })),
                }
              : run
          )
        );
      }, 420);

      const t2 = setTimeout(() => {
        setAgentRuns((prev) =>
          prev.map((run) =>
            run.id === runId
              ? {
                  ...run,
                  tasks: run.tasks.map((task, idx) => ({
                    ...task,
                    progress: idx === 0 ? 100 : 78 + (idx % 2) * 10,
                    status: idx === 0 ? "completed" : "running",
                  })),
                }
              : run
          )
        );
      }, 900);

      const t3 = setTimeout(() => {
        const finalTimestamp = `Today, ${formatTimeNow()}`;

        setAgentRuns((prev) =>
          prev.map((run) =>
            run.id === runId
              ? {
                  ...run,
                  status: "completed",
                  tasks: run.tasks.map((task) => ({
                    ...task,
                    progress: 100,
                    status: "completed",
                  })),
                  combinedResult: plan.combinedResult,
                }
              : run
          )
        );

        const assistantMsg = {
          id: `msg-a-${Date.now()}`,
          role: "assistant",
          timestamp: finalTimestamp,
          mode,
          involvedAgents: plan.involvedAgents,
          orchestratorNote: plan.orchestratorPlan,
          agentFindings: plan.tasks.map((task) => ({
            agent: task.agent,
            text: task.finding,
          })),
          memoryUsed: plan.memoryReferenced,
          content: plan.content,
          resources: plan.resources,
        };

        setMessages((prev) => [...prev, assistantMsg]);

        // Optionally auto-save recommended resources if enabled in Settings
        if (profile.autoSaveRecommended && plan.resources.length > 0) {
          setLibrary((prev) => {
            const next = [...prev];
            plan.resources.forEach((res) => {
              if (!next.some((item) => item.title === res.title)) {
                next.unshift({
                  ...res,
                  origin: "recommended",
                  saved: true,
                  status: "not_started",
                  recommendedBy: "Learning Agent",
                  note: "Auto-saved from AI conversation.",
                });
              }
            });
            return next;
          });
        }

        setIsOrchestrating(false);
        setActiveRunId(null);
      }, 1520);

      timersRef.current.push(t1, t2, t3);
    },
    [isOrchestrating, selectedAgentMode, profile, memories]
  );

  const startNewChat = useCallback(() => {
    setMessages(INITIAL_MESSAGES);
    showToast("Started a fresh notebook chat");
  }, [showToast]);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setProfile(INITIAL_PROFILE);
    setRoadmapPhases(INITIAL_ROADMAP_PHASES);
    setLibrary(INITIAL_LIBRARY);
    setMemories(INITIAL_MEMORIES);
    setAgentRuns(INITIAL_AGENT_RUNS);
    setMessages(INITIAL_MESSAGES);
    setSelectedAgentMode("auto");
    setActivePage("Dashboard");
    showToast("Demo notebook reset");
  }, [showToast]);

  const activeRun = agentRuns.find((r) => r.id === activeRunId) || null;

  return (
    <AppContext.Provider
      value={{
        view,
        setView,
        authMode,
        setAuthMode,
        authUser,
        openAuth,
        loginUser,
        signupUser,
        logoutUser,
        activePage,
        setActivePage,
        searchQuery,
        setSearchQuery,
        profile,
        updateProfile,
        roadmapPhases,
        allRoadmapTasks,
        completedTasksCount,
        roadmapProgress,
        toggleRoadmapTask,
        addRoadmapTask,
        library,
        toggleSaveResource,
        cycleResourceStatus,
        memories,
        addMemory,
        deleteMemory,
        skills,
        agentRuns,
        messages,
        selectedAgentMode,
        setSelectedAgentMode,
        isOrchestrating,
        activeRun,
        sendChatMessage,
        startNewChat,
        resetDemoData,
        toast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return ctx;
}
