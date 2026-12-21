
import { TrendingUp } from "lucide-react";
import "./WeeklyProgress.css";

const weeklyData = [
  { day: "Mon", hours: 1.5 },
  { day: "Tue", hours: 2.5 },
  { day: "Wed", hours: 1 },
  { day: "Thu", hours: 3 },
  { day: "Fri", hours: 2 },
  { day: "Sat", hours: 2.5 },
  { day: "Sun", hours: 0 },
];

function WeeklyProgress() {
  const totalHours = weeklyData.reduce(
    (total, item) => total + item.hours,
    0
  );

  const maxHours = Math.max(...weeklyData.map((item) => item.hours), 1);

  return (
    <section className="weekly-section">
      <div className="section-heading">
        <h2>Weekly Progress</h2>
        <p>Your study consistency this week</p>
      </div>

      <div className="weekly-card">
        <div className="weekly-card-header">
          <div>
            <span className="weekly-label">Total Study Time</span>
            <h3>{totalHours} <small>hours</small></h3>
          </div>

          <div className="weekly-icon">
            <TrendingUp size={21} />
          </div>
        </div>

        <div className="weekly-chart">
          {weeklyData.map((item) => (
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
