
import { Search, Bell, ChevronDown } from "lucide-react";
import "./Header.css";

function Header() {
  return (
    <header className="dashboard-header">

      <div className="header-title">
        <span className="header-date">MONDAY, DECEMBER 21</span>
        <h1>My Dashboard</h1>
      </div>

      <div className="header-actions">

        <div className="header-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search anything..."
            aria-label="Search anything"
          />
            <span className="search-shortcut">⌘ K</span>
        </div>

        <button className="notification-btn" aria-label="Notifications">
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        <button className="profile-btn">
          <div className="profile-avatar">A</div>
          <div className="profile-info">
            <span className="profile-name">My Profile</span>
            <span className="profile-role">Student</span>
          </div>
          <ChevronDown size={16} />
        </button>

      </div>
    </header>
  );
}

export default Header;
