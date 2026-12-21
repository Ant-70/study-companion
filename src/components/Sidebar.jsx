
import { useState } from "react";
import {
  LayoutDashboard,
  MessageCircle,
  Library,
  ClipboardList,
  Timer,
  TrendingUp,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

import "./Sidebar.css";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "AI Study Assistant", icon: MessageCircle },
  { name: "My Library", icon: Library },
  { name: "Exam Practice", icon: ClipboardList },
  { name: "Focus Mode", icon: Timer },
  { name: "My Progress", icon: TrendingUp },
];

function Sidebar() {
  const [activeItem, setActiveItem] = useState("Dashboard");
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>

      {/* Logo */}
      <div className="sidebar-header">
        <div className="logo-icon">
          <Library size={25} />
        </div>

        {!collapsed && (
          <h2 className="logo-name">Study Companion</h2>
        )}

        <button
          className="collapse-btn"
          onClick={() => setCollapsed(!collapsed)}
          aria-label="Toggle sidebar"
        >
          {collapsed
            ? <PanelLeftOpen size={19} />
            : <PanelLeftClose size={19} />
          }
        </button>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        <p className="nav-label">
          {!collapsed && "MENU"}
        </p>

        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              className={`nav-item ${
                activeItem === item.name ? "active" : ""
              }`}
              onClick={() => setActiveItem(item.name)}
              title={collapsed ? item.name : ""}
            >
              <Icon size={20} strokeWidth={1.8} />

              {!collapsed && (
                <span>{item.name}</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Settings */}
      <div className="sidebar-bottom">
        <button
          className={`nav-item ${
            activeItem === "Settings" ? "active" : ""
          }`}
          onClick={() => setActiveItem("Settings")}
          title={collapsed ? "Settings" : ""}
        >
          <Settings size={20} strokeWidth={1.8} />
          {!collapsed && <span>Settings</span>}
        </button>
      </div>

    </aside>
  );
}

export default Sidebar;
