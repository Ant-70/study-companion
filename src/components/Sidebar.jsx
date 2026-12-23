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
import { BunnyMascot, PottedPlantDoodle, TapeStrip } from "./NotebookDoodles";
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
          title="luumy"
        >
          <BunnyMascot size={38} />

          {!collapsed && (
            <div className="logo-text-wrap">
              <h2 className="logo-name">luumy</h2>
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
              <span className="nav-icon-wrap">
                <Icon size={17} strokeWidth={isActive ? 2.1 : 1.75} />
              </span>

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

      {/* Bottom Settings + Taped Sticky Note & Potted Plant (from reference UI) */}
      <div className="sidebar-bottom">
        <button
          type="button"
          className={`nav-item ${activeItem === "Settings" ? "active" : ""}`}
          onClick={() => onNavigate("Settings")}
          title={collapsed ? "Settings" : ""}
        >
          <span className="nav-icon-wrap">
            <Settings size={17} strokeWidth={activeItem === "Settings" ? 2.1 : 1.75} />
          </span>
          {!collapsed && <span>Settings</span>}
        </button>

        {!collapsed && (
          <div className="sidebar-sticky-note">
            <TapeStrip className="sticky-tape" />
            <p className="hand-note">
              Big journeys begin with small steps. ♡
            </p>
            <small className="sticky-goal">Goal: {profile.careerGoal}</small>
          </div>
        )}

        {!collapsed && (
          <div className="sidebar-plant-wrap">
            <PottedPlantDoodle size={62} />
          </div>
        )}
      </div>
    </aside>
  );
}

export default Sidebar;
