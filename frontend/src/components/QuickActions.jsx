
import {
  MessageCircle,
  Timer,
  Library,
  ClipboardList,
  ArrowUpRight,
} from "lucide-react";

import "./QuickActions.css";

const actions = [
  {
    title: "Ask AI Assistant",
    description: "Get help with a topic",
    icon: MessageCircle,
    color: "blue",
  },
  {
    title: "Start Focus",
    description: "Begin a focus session",
    icon: Timer,
    color: "peach",
  },
  {
    title: "Open Library",
    description: "Access study materials",
    icon: Library,
    color: "yellow",
  },
  {
    title: "Practice Exam",
    description: "Test your knowledge",
    icon: ClipboardList,
    color: "green",
  },
];

function QuickActions() {
  return (
    <section className="quick-actions-section">
      <div className="section-heading">
        <h2>Quick Actions</h2>
        <p>Jump straight into what you need.</p>
      </div>

      <div className="quick-actions-grid">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <button className="quick-action-card" key={action.title}>
              <div className={`quick-action-icon ${action.color}`}>
                <Icon size={21} strokeWidth={1.8} />
              </div>

              <div className="quick-action-details">
                <h3>{action.title}</h3>
                <p>{action.description}</p>
              </div>

              <ArrowUpRight
                className="quick-action-arrow"
                size={17}
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}

export default QuickActions;
