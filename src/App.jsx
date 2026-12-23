import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard from "./components/Dashboard";
import AIStudyAssistant from "./components/AIStudyAssistant";
import MyLibrary from "./components/MyLibrary";
import MyRoadmap from "./components/MyRoadmap";
import AgentActivity from "./components/AgentActivity";
import ProgressMemory from "./components/ProgressMemory";
import SettingsPage from "./components/SettingsPage";
import { AppProvider, useApp } from "./context/AppContext";

import "./App.css";

function AppShell() {
  const { activePage, setActivePage, toast } = useApp();

  return (
    <div className="app-container">
      <Sidebar activeItem={activePage} onNavigate={setActivePage} />

      <main className="main-content">
        <Header />

        {activePage === "Dashboard" && <Dashboard />}
        {activePage === "AI Assistant" && <AIStudyAssistant />}
        {activePage === "My Library" && <MyLibrary />}
        {activePage === "My Roadmap" && <MyRoadmap />}
        {activePage === "Agent Activity" && <AgentActivity />}
        {activePage === "My Progress & Memory" && <ProgressMemory />}
        {activePage === "Settings" && <SettingsPage />}
      </main>

      {toast && (
        <div className="notebook-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

export default App;
