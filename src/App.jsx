import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard from "./components/Dashboard";
import AIStudyAssistant from "./components/AIStudyAssistant";
import MyLibrary from "./components/MyLibrary";
import MyRoadmap from "./components/MyRoadmap";
import AgentActivity from "./components/AgentActivity";
import ProgressMemory from "./components/ProgressMemory";
import SettingsPage from "./components/SettingsPage";
import LandingPage from "./components/LandingPage";
import AuthPage from "./components/AuthPage";
import { AppProvider, useApp } from "./context/AppContext";

import "./App.css";

function AppShell() {
  const { view, activePage, setActivePage, toast } = useApp();

  return (
    <>
      {view === "landing" && <LandingPage />}

      {view === "auth" && <AuthPage />}

      {view === "app" && (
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
        </div>
      )}

      {toast && (
        <div className="notebook-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </>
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
