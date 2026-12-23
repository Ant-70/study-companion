import { useState, useRef, useEffect } from "react";
import { Search, Bell, ChevronDown, CheckCircle2, Sparkles, Settings, LogOut } from "lucide-react";
import { useApp } from "../context/AppContext";
import "./Header.css";

const PAGE_LABELS = {
  Dashboard: { title: "My Dashboard", note: "today's study page" },
  "AI Assistant": { title: "AI Assistant", note: "central multi-agent desk" },
  "My Library": { title: "My Library", note: "saved & recommended" },
  "My Roadmap": { title: "My Roadmap", note: "step by step pathway" },
  "Agent Activity": { title: "Agent Activity", note: "live orchestration log" },
  "My Progress & Memory": { title: "My Progress & Memory", note: "what luumy remembers" },
  Settings: { title: "Settings", note: "notebook preferences" },
};

function Header() {
  const {
    activePage,
    setActivePage,
    searchQuery,
    setSearchQuery,
    profile,
    agentRuns,
    isOrchestrating,
    logoutUser,
  } = useApp();

  const [showNotifs, setShowNotifs] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifs(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const meta = PAGE_LABELS[activePage] || PAGE_LABELS.Dashboard;
  const recentRuns = agentRuns.slice(0, 3);

  const todayFormatted = new Date()
    .toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    })
    .toUpperCase();

  const handleSearchKeyDown = (e) => {
    if (e.key === "Enter" && searchQuery.trim()) {
      setActivePage("My Library");
    }
  };

  return (
    <header className="dashboard-header">
      <div className="header-title">
        <div className="header-eyebrow-row">
          <span className="header-date">{todayFormatted}</span>
          <span className="header-hand-note hand-note">· {meta.note}</span>
        </div>
        <h1>{meta.title}</h1>
      </div>

      <div className="header-actions">
        <div className="header-search">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search library, notes..."
            aria-label="Search library and notes"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleSearchKeyDown}
          />
          {searchQuery ? (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => setSearchQuery("")}
            >
              ×
            </button>
          ) : (
            <span className="search-shortcut">↵</span>
          )}
        </div>

        <div className="notif-wrapper" ref={notifRef}>
          <button
            type="button"
            className="notification-btn"
            aria-label="Notifications"
            onClick={() => setShowNotifs((v) => !v)}
          >
            <Bell size={18} />
            <span className={`notification-dot ${isOrchestrating ? "running" : ""}`} />
          </button>

          {showNotifs && (
            <div className="notif-popover notebook-card">
              <div className="notif-popover-header">
                <span>Recent Agent Updates</span>
                <button
                  type="button"
                  onClick={() => {
                    setActivePage("Agent Activity");
                    setShowNotifs(false);
                  }}
                >
                  View all
                </button>
              </div>
              <div className="notif-list">
                {recentRuns.map((run) => (
                  <button
                    type="button"
                    key={run.id}
                    className="notif-item"
                    onClick={() => {
                      setActivePage("Agent Activity");
                      setShowNotifs(false);
                    }}
                  >
                    {run.status === "running" ? (
                      <Sparkles size={15} className="notif-icon running" />
                    ) : (
                      <CheckCircle2 size={15} className="notif-icon done" />
                    )}
                    <div>
                      <p>{run.query}</p>
                      <span>
                        {run.status === "running" ? "Running in parallel…" : run.timestamp}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="profile-menu-wrap" ref={profileRef}>
          <button
            type="button"
            className="profile-btn"
            onClick={() => setShowProfileMenu((v) => !v)}
            title="Account menu"
          >
            <div className="profile-avatar">{profile.avatarInitial}</div>
            <div className="profile-info">
              <span className="profile-name">{profile.name}</span>
              <span className="profile-role">{profile.year}</span>
            </div>
            <ChevronDown size={15} />
          </button>

          {showProfileMenu && (
            <div className="profile-popover notebook-card">
              <button
                type="button"
                className="profile-popover-item"
                onClick={() => {
                  setActivePage("Settings");
                  setShowProfileMenu(false);
                }}
              >
                <Settings size={14} />
                <span>Settings</span>
              </button>
              <button
                type="button"
                className="profile-popover-item danger"
                onClick={() => {
                  setShowProfileMenu(false);
                  logoutUser();
                }}
              >
                <LogOut size={14} />
                <span>Log out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
