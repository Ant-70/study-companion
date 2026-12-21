
import { useState } from "react";
import { FileText, ClipboardList, Code2, CalendarDays } from "lucide-react";
import "./UpcomingDeadlines.css";

const initialDeadlines = [
  {
    id: 1,
    title: "AI Assignment",
    subject: "Artificial Intelligence",
    date: "Tomorrow",
    icon: FileText,
    color: "peach",
  },
  {
    id: 2,
    title: "CN Unit Test",
    subject: "Computer Networks",
    date: "In 3 days",
    icon: ClipboardList,
    color: "blue",
  },
  {
    id: 3,
    title: "DSA Practice Submission",
    subject: "Data Structures",
    date: "In 5 days",
    icon: Code2,
    color: "yellow",
  },
];

function UpcomingDeadlines() {
  const [deadlines, setDeadlines] = useState(initialDeadlines);

  const markCompleted = (id) => {
    setDeadlines((previous) =>
      previous.map((item) =>
        item.id === id
          ? { ...item, completed: !item.completed }
          : item
      )
    );
  };

  return (
    <section className="deadlines-section">
      <div className="section-heading">
        <h2>Upcoming Deadlines</h2>
        <p>Stay on top of your important tasks.</p>
      </div>

      <div className="deadlines-card">
        {deadlines.map((item) => {
          const Icon = item.icon;

          return (
            <div
              className={`deadline-item ${item.completed ? "deadline-completed" : ""}`}
              key={item.id}
            >
              <div className={`deadline-icon ${item.color}`}>
                <Icon size={20} />
              </div>

              <div className="deadline-details">
                <h3>{item.title}</h3>
                <p>{item.subject}</p>
              </div>

              <div className="deadline-action">
                <span>{item.completed ? "Completed" : item.date}</span>
                <button onClick={() => markCompleted(item.id)}>
                  {item.completed ? "Undo" : "Done"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default UpcomingDeadlines;
