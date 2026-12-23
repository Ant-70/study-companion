
import { Clock3, ListChecks, Flame } from "lucide-react";
import "./TodaysOverview.css";

const overviewItems = [
  {
    title: "Study Time",
    value: "2h 30m",
    subtitle: "Today's focused time",
    icon: Clock3,
    color: "blue",
  },
  {
    title: "Tasks Done",
    value: "4/6",
    subtitle: "2 tasks remaining",
    icon: ListChecks,
    color: "peach",
  },
  {
    title: "Current Streak",
    value: "5 Days",
    subtitle: "Keep it going!",
    icon: Flame,
    color: "yellow",
  },
];

function TodaysOverview() {
  return (
    <section className="overview-section">
      <div className="section-heading">
        <h2>Today's Overview</h2>
        <p>A quick look at your daily progress</p>
      </div>

      <div className="overview-grid">
        {overviewItems.map((item) => {
          const Icon = item.icon;

          return (
            <div className="overview-card" key={item.title}>
              <div className={`overview-icon ${item.color}`}>
                <Icon size={21} strokeWidth={1.8} />
              </div>

              <h3>{item.value}</h3>
              <p className="overview-title">{item.title}</p>
              <span>{item.subtitle}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default TodaysOverview;
