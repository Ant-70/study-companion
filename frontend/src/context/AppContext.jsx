import { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import {
  INITIAL_PROFILE,
  INITIAL_ROADMAP_PHASES,
  INITIAL_LIBRARY,
  INITIAL_MEMORIES,
  INITIAL_SKILLS,
  INITIAL_AGENT_RUNS,
} from "../data/mockData";
import {
  authApi,
  clearStoredToken,
  getStoredToken,
  setStoredToken,
  setUnauthorizedHandler,
  studyAssistantApi,
} from "../services/api";
import {
  assistantMessageFromResponse,
  formatChatTimestamp,
  friendlyStudyError,
  historyItemsToMessages,
} from "../services/studyAssistantMessages";

const STORAGE_KEY = "edusphere_ai_notebook_v1";

const AppContext = createContext(null);

function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function AppProvider({ children }) {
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
  const [messages, setMessages] = useState([]);
  const [selectedAgentMode, setSelectedAgentMode] = useState(
    () => loadPersistedState()?.profile?.defaultAgentMode || "auto"
  );
  const [isOrchestrating] = useState(false);
  const [activeRunId] = useState(null);
  const [isStudyAssistantLoading, setIsStudyAssistantLoading] = useState(false);
  const [chatHistoryLoading, setChatHistoryLoading] = useState(false);
  const [chatError, setChatError] = useState(null);
  const [toast, setToast] = useState(null);
  const [authUser, setAuthUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(() => Boolean(getStoredToken()));
  const [showLanding, setShowLanding] = useState(true);
  const [authMode, setAuthMode] = useState("login");

  const timersRef = useRef([]);
  const freshChatRef = useRef(false);
  const historyRequestRef = useRef(0);
  const studyRequestRef = useRef(false);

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
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [profile, roadmapPhases, library, memories, agentRuns]);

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

  const syncUserToProfile = useCallback((user) => {
    if (!user?.name) return;
    const cleanName = user.name.trim();
    setProfile((prev) => ({
      ...prev,
      name: cleanName,
      avatarInitial: cleanName.charAt(0).toUpperCase() || prev.avatarInitial,
    }));
  }, []);

  const openAuth = useCallback((mode = "login") => {
    setAuthMode(mode);
    setShowLanding(false);
  }, []);

  const openLanding = useCallback(() => {
    setShowLanding(true);
  }, []);

  // Restore JWT session on boot & register 401 handler
  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearStoredToken();
      setAuthUser(null);
      setMessages([]);
      setChatError(null);
      setIsStudyAssistantLoading(false);
      studyRequestRef.current = false;
      setActivePage("Dashboard");
      showToast("Session expired. Please sign in again.");
    });

    const token = getStoredToken();
    if (!token) {
      return;
    }

    let cancelled = false;
    authApi
      .me()
      .then((user) => {
        if (cancelled) return;
        setAuthUser(user);
        syncUserToProfile(user);
      })
      .catch(() => {
        if (cancelled) return;
        clearStoredToken();
        setAuthUser(null);
      })
      .finally(() => {
        if (!cancelled) {
          setAuthLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [showToast, syncUserToProfile]);

  const login = useCallback(
    async ({ email, password }) => {
      const data = await authApi.login({ email, password });
      setStoredToken(data.access_token);
      setAuthUser(data.user);
      syncUserToProfile(data.user);
      const firstName = data.user?.name?.split(" ")[0] || "Student";
      showToast(`Welcome back, ${firstName}!`);
      return data.user;
    },
    [showToast, syncUserToProfile]
  );

  const register = useCallback(
    async ({ name, email, password }) => {
      const data = await authApi.register({ name, email, password });
      setStoredToken(data.access_token);
      setAuthUser(data.user);
      syncUserToProfile(data.user);
      showToast("Account created! Welcome to EduSphere AI.");
      return data.user;
    },
    [showToast, syncUserToProfile]
  );

  const logout = useCallback(() => {
    clearStoredToken();
    freshChatRef.current = false;
    historyRequestRef.current += 1;
    studyRequestRef.current = false;
    setAuthUser(null);
    setMessages([]);
    setChatError(null);
    setIsStudyAssistantLoading(false);
    setChatHistoryLoading(false);
    setActivePage("Dashboard");
    showToast("Signed out");
  }, [showToast]);

  useEffect(() => {
    if (!authUser) {
      return undefined;
    }

    const requestId = historyRequestRef.current + 1;
    historyRequestRef.current = requestId;
    let cancelled = false;

    if (freshChatRef.current) {
      setChatHistoryLoading(false);
      return undefined;
    }

    setChatHistoryLoading(true);
    studyAssistantApi
      .getHistory({ limit: 100, offset: 0 })
      .then((data) => {
        if (cancelled || requestId !== historyRequestRef.current || studyRequestRef.current) {
          return;
        }
        if (freshChatRef.current) {
          return;
        }
        setMessages(historyItemsToMessages(data?.items || []));
        setChatError(null);
      })
      .catch((err) => {
        if (cancelled || requestId !== historyRequestRef.current) {
          return;
        }
        const message = friendlyStudyError(err);
        setChatError(message);
        showToast(message);
      })
      .finally(() => {
        if (!cancelled && requestId === historyRequestRef.current) {
          setChatHistoryLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authUser, showToast]);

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
            summary: resource.summary || "Saved directly from an EduSphere AI conversation.",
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

  const sendChatMessage = useCallback(
    async (rawText, modeOverride = null, navigateToAssistant = false) => {
      const text = String(rawText || "").trim();
      if (!text || studyRequestRef.current) return false;

      if (text.length < 2) {
        const message = "Please enter a question with at least 2 characters.";
        setChatError(message);
        showToast(message);
        return false;
      }

      const mode = modeOverride || selectedAgentMode || "auto";
      if (modeOverride) {
        setSelectedAgentMode(modeOverride);
      }
      if (navigateToAssistant) {
        setActivePage("AI Assistant");
      }

      const localId = `msg-u-local-${Date.now()}`;
      freshChatRef.current = false;
      historyRequestRef.current += 1;
      studyRequestRef.current = true;
      setChatError(null);
      setMessages((prev) => [
        ...prev,
        {
          id: localId,
          role: "user",
          text,
          mode,
          timestamp: formatChatTimestamp(new Date().toISOString()),
        },
      ]);
      setIsStudyAssistantLoading(true);

      try {
        const data = await studyAssistantApi.ask({
          question: text,
          grade_level: "high school",
        });
        const savedAt = formatChatTimestamp(data?.created_at);
        setMessages((prev) => [
          ...prev.map((msg) =>
            msg.id === localId
              ? {
                  ...msg,
                  id: `msg-u-${data.chat_id}`,
                  chatId: data.chat_id,
                  timestamp: savedAt,
                }
              : msg
          ),
          assistantMessageFromResponse(data),
        ]);
        return true;
      } catch (err) {
        setMessages((prev) => prev.filter((msg) => msg.id !== localId));
        const message = friendlyStudyError(err);
        setChatError(message);
        showToast(message);
        return false;
      } finally {
        studyRequestRef.current = false;
        setIsStudyAssistantLoading(false);
      }
    },
    [selectedAgentMode, showToast]
  );

  const startNewChat = useCallback(() => {
    freshChatRef.current = true;
    historyRequestRef.current += 1;
    setMessages([]);
    setChatError(null);
    setChatHistoryLoading(false);
    showToast("Started a fresh chat. Earlier replies stay saved on the server.");
  }, [showToast]);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setProfile(INITIAL_PROFILE);
    setRoadmapPhases(INITIAL_ROADMAP_PHASES);
    setLibrary(INITIAL_LIBRARY);
    setMemories(INITIAL_MEMORIES);
    setAgentRuns(INITIAL_AGENT_RUNS);
    setSelectedAgentMode("auto");
    setActivePage("Dashboard");
    showToast("Demo notebook reset");
  }, [showToast]);

  const activeRun = agentRuns.find((r) => r.id === activeRunId) || null;

  return (
    <AppContext.Provider
      value={{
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
        isStudyAssistantLoading,
        chatHistoryLoading,
        chatError,
        selectedAgentMode,
        setSelectedAgentMode,
        isOrchestrating,
        activeRun,
        sendChatMessage,
        startNewChat,
        resetDemoData,
        toast,
        authUser,
        authLoading,
        showLanding,
        authMode,
        openAuth,
        openLanding,
        setAuthMode,
        isAuthenticated: Boolean(authUser),
        login,
        register,
        logout,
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
