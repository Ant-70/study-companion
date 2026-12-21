
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import "./App.css";
import TodaysOverview from "./components/TodaysOverview";
import ContinueLearning from "./components/ContinueLearning.jsx";
import StudyPlan from "./components/StudyPlan.jsx";
import WeeklyProgress from "./components/WeeklyProgress.jsx";
import UpcomingDeadlines from "./components/UpcomingDeadlines.jsx";
import QuickActions from "./components/QuickActions.jsx";
import StudyTip from "./components/StudyTip.jsx";

function App() {
  return (
    <div className="app-container">
      <Sidebar />

      <main className="main-content">
        <Header />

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
<UpcomingDeadlines />
<QuickActions />
<StudyTip />
      </main>
    </div>
  );
}

export default App;
