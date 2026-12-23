import { TrendingUp } from "lucide-react";
import { WEEKLY_STUDY_DATA } from "../data/mockData";
import { useApp } from "../context/AppContext";
import "./WeeklyProgress.css";

function WeeklyProgress() {
  const { profile } = useApp();

  const totalHours = WEEKLY_STUDY_DATA.reduce(
    (total, item) => total + item.hours,
    0
  );

  const maxHours = Math.max(...WEEKLY_STUDY_DATA.map((item) => item.hours), 1);

  return (
    <section className="weekly-section">
      <div className="section-heading">
        <div>
          <h2>Weekly Study Rhythm</h2>
          <p>Goal: {profile.weeklyGoalHours} hours per week</p>
        </div>
      </div>

      <div className="weekly-card notebook-card">
        <div className="weekly-card-header">
          <div>
            <span className="weekly-label">Total Study Time</span>
            <h3>
              {totalHours.toFixed(1)} <small>hours</small>
            </h3>
          </div>

          <div className="weekly-icon">
            <TrendingUp size={19} />
          </div>
        </div>

        <div className="weekly-chart">
          {WEEKLY_STUDY_DATA.map((item) => (
            <div className="chart-column" key={item.day}>
              <span className="chart-value">
                {item.hours > 0 ? `${item.hours}h` : ""}
              </span>

              <div className="chart-bar-wrapper">
                <div
                  className="chart-bar"
                  style={{
                    height: `${(item.hours / maxHours) * 100}%`,
                  }}
                />
              </div>

              <span className="chart-day">{item.day}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default WeeklyProgress;
