import { useState } from "react";
import { RotateCcw, Save, LogOut } from "lucide-react";
import { useApp } from "../context/AppContext";
import AgentSelector from "./AgentSelector";
import "./SettingsPage.css";

function SettingsPage() {
  const { profile, updateProfile, resetDemoData, logoutUser, authUser } = useApp();

  const [name, setName] = useState(profile.name);
  const [careerGoal, setCareerGoal] = useState(profile.careerGoal);
  const [targetTimeline, setTargetTimeline] = useState(profile.targetTimeline);
  const [weeklyGoalHours, setWeeklyGoalHours] = useState(profile.weeklyGoalHours);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || profile.name,
      careerGoal: careerGoal.trim() || profile.careerGoal,
      targetTimeline: targetTimeline.trim() || profile.targetTimeline,
      weeklyGoalHours: Number(weeklyGoalHours) || profile.weeklyGoalHours,
    });
  };

  return (
    <div className="settings-page fade-in">
      <div className="page-intro">
        <div>
          <span className="page-intro-eyebrow">personalize your notebook</span>
          <h1>Settings</h1>
          <p>
            Manage your student profile, default AI agent mode, and local notebook
            preferences.
          </p>
        </div>
      </div>

      <div className="settings-grid">
        {/* Student Profile */}
        <form className="settings-card notebook-card" onSubmit={handleSaveProfile}>
          <h2>Student Profile & Goal</h2>
          <p className="settings-sub">
            Shared with your Career Agent and Student Memory System.
          </p>

          <label className="set-field">
            <span>Full Name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>

          <label className="set-field">
            <span>Current Career Goal</span>
            <input
              type="text"
              value={careerGoal}
              onChange={(e) => setCareerGoal(e.target.value)}
            />
          </label>

          <div className="set-row">
            <label className="set-field">
              <span>Target Timeline</span>
              <input
                type="text"
                value={targetTimeline}
                onChange={(e) => setTargetTimeline(e.target.value)}
              />
            </label>

            <label className="set-field">
              <span>Weekly Study Goal (hrs)</span>
              <input
                type="number"
                min={1}
                max={60}
                value={weeklyGoalHours}
                onChange={(e) => setWeeklyGoalHours(e.target.value)}
              />
            </label>
          </div>

          <button type="submit" className="settings-save-btn">
            <Save size={15} />
            <span>Save profile</span>
          </button>
        </form>

        {/* AI Assistant Preferences */}
        <div className="settings-card notebook-card">
          <h2>AI Assistant Preferences</h2>
          <p className="settings-sub">
            Choose how the central Orchestrator handles new conversations.
          </p>

          <div className="set-field">
            <span>Default Agent Selection</span>
            <AgentSelector
              value={profile.defaultAgentMode}
              onChange={(mode) => updateProfile({ defaultAgentMode: mode })}
              compact
            />
          </div>

          <label className="toggle-row">
            <div>
              <strong>Show orchestration breakdowns</strong>
              <span>Display expandable agent findings below assistant replies</span>
            </div>
            <input
              type="checkbox"
              checked={!!profile.showOrchestrationNotes}
              onChange={(e) =>
                updateProfile({ showOrchestrationNotes: e.target.checked })
              }
            />
          </label>

          <label className="toggle-row">
            <div>
              <strong>Auto-save recommended resources</strong>
              <span>Add Learning Agent picks directly into My Library</span>
            </div>
            <input
              type="checkbox"
              checked={!!profile.autoSaveRecommended}
              onChange={(e) =>
                updateProfile({ autoSaveRecommended: e.target.checked })
              }
            />
          </label>

          <label className="toggle-row">
            <div>
              <strong>Milestone reminders</strong>
              <span>Highlight upcoming deadlines inside the notebook header</span>
            </div>
            <input
              type="checkbox"
              checked={!!profile.notifyMilestoneDue}
              onChange={(e) =>
                updateProfile({ notifyMilestoneDue: e.target.checked })
              }
            />
          </label>

          <div className="reset-zone">
            <div>
              <strong>Account session</strong>
              <span>
                {authUser?.email
                  ? `Signed in as ${authUser.email}`
                  : "Return to the luumy landing & login page."}
              </span>
            </div>
            <button type="button" className="reset-btn" onClick={logoutUser}>
              <LogOut size={14} />
              <span>Log out</span>
            </button>
          </div>

          <div className="reset-zone">
            <div>
              <strong>Reset demo notebook</strong>
              <span>Restore initial sample roadmap, chat, library, and memory data.</span>
            </div>
            <button type="button" className="reset-btn" onClick={resetDemoData}>
              <RotateCcw size={14} />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SettingsPage;
