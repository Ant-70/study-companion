
import { useState } from "react";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import TodaysOverview from "./components/TodaysOverview";
import ContinueLearning from "./components/ContinueLearning.jsx";
import StudyPlan from "./components/StudyPlan.jsx";
import WeeklyProgress from "./components/WeeklyProgress.jsx";
import UpcomingDeadlines from "./components/UpcomingDeadlines.jsx";
import QuickActions from "./components/QuickActions.jsx";
import StudyTip from "./components/StudyTip.jsx";
import AIStudyAssistant from "./components/AIStudyAssistant.jsx";

import "./App.css";

function App() {
  const [activeItem, setActiveItem] = useState("Dashboard");

  return (
    <div className="app-container">

      <Sidebar
        activeItem={activeItem}
        onNavigate={setActiveItem}
      />

      <main className="main-content">

        <Header />

        {activeItem === "Dashboard" && (
          <>
            <section className="dashboard-placeholder">
              <h2>Your learning journey starts here.</h2>
              <p>Let's make today a productive day!</p>
            </section>

            <TodaysOverview />

            <ContinueLearning />

            <div className="dashboard-grid">
              <StudyPlan />
              <WeeklyProgress />
            </div>

            <div className="dashboard-grid secondary-grid">
              <UpcomingDeadlines />
              <QuickActions />
            </div>

            <StudyTip />
          </>
        )}

        {activeItem === "AI Study Assistant" && (
          <AIStudyAssistant />
        )}

      </main>
    </div>
  );
}

export default App;
