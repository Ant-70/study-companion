import { useState } from "react";
import {
  LayoutDashboard,
  MessageCircle,
  Library,
  Map,
  Activity,
  Brain,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { OpenBookDoodle } from "./NotebookDoodles";
import { useApp } from "../context/AppContext";
import "./Sidebar.css";

const primaryItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "AI Assistant", icon: MessageCircle },
  { name: "My Library", icon: Library },
  { name: "My Roadmap", icon: Map },
  { name: "Agent Activity", icon: Activity },
  { name: "My Progress & Memory", icon: Brain },
];

function Sidebar({ activeItem, onNavigate }) {
  const [collapsed, setCollapsed] = useState(false);
  const { isOrchestrating, profile } = useApp();

  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      {/* Brand Header */}
      <div className="sidebar-header">
        <button
          type="button"
          className="logo-brand-btn"
          onClick={() => onNavigate("Dashboard")}
          title="EduSphere AI"
        >
          <div className="logo-icon">
            <OpenBookDoodle size={21} color="#2f5a76" />
          </div>

          {!collapsed && (
            <div className="logo-text-wrap">
              <h2 className="logo-name">EduSphere AI</h2>
              <span className="logo-tagline hand-note">study notebook</span>
            </div>
          )}
        </button>

        <button
          type="button"
          className="collapse-btn"
          onClick={() => setCollapsed(!collapsed)}
          aria-label="Toggle sidebar"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav" aria-label="Main navigation">
        {!collapsed && <p className="nav-label">NOTEBOOK MENU</p>}

        {primaryItems.map((item) => {
          const Icon = item.icon;
          const isActivity = item.name === "Agent Activity";
          const isActive = activeItem === item.name;

          return (
            <button
              type="button"
              key={item.name}
              className={`nav-item ${isActive ? "active" : ""}`}
              onClick={() => onNavigate(item.name)}
              title={collapsed ? item.name : ""}
            >
              <Icon size={19} strokeWidth={isActive ? 2.1 : 1.75} />

              {!collapsed && <span>{item.name}</span>}

              {isActivity && isOrchestrating && (
                <span
                  className="nav-live-dot"
                  title="Agents running in parallel"
                  aria-label="Agents running"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Settings + subtle student note */}
      <div className="sidebar-bottom">
        {!collapsed && (
          <div className="sidebar-goal-note">
            <span className="sidebar-goal-label hand-note">current focus</span>
            <p>{profile.careerGoal}</p>
          </div>
        )}

        <button
          type="button"
          className={`nav-item ${activeItem === "Settings" ? "active" : ""}`}
          onClick={() => onNavigate("Settings")}
          title={collapsed ? "Settings" : ""}
        >
          <Settings size={19} strokeWidth={activeItem === "Settings" ? 2.1 : 1.75} />
          {!collapsed && <span>Settings</span>}
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
