
import { useState } from "react";
import { BookOpen, Brain, Code2, Clock3 } from "lucide-react";
import "./StudyPlan.css";

const initialTasks = [
  {
    id: 1,
    title: "Data Structures",
    topic: "Arrays & Linked Lists",
    duration: "1 hour",
    icon: BookOpen,
    color: "blue",
  },
  {
    id: 2,
    title: "Artificial Intelligence",
    topic: "Predicate Logic",
    duration: "45 min",
    icon: Brain,
    color: "peach",
  },
  {
    id: 3,
    title: "DSA Practice",
    topic: "5 Coding Questions",
    duration: "1 hour",
    icon: Code2,
    color: "yellow",
  },
];

function StudyPlan() {
  const [tasks, setTasks] = useState(initialTasks);

  const completedCount = tasks.filter((task) => task.completed).length;

  const toggleTask = (id) => {
    setTasks((previousTasks) =>
      previousTasks.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  };

  return (
    <section className="study-plan-section">
      <div className="section-heading">
        <h2>Today's Study Plan</h2>
        <p>Small steps make a big difference.</p>
      </div>

      <div className="study-plan-card">
        <div className="study-plan-header">
          <div>
            <h3>Your Tasks</h3>
            <p>Today's learning goals</p>
          </div>

          <span className="task-count">
            {completedCount}/{tasks.length} Completed
          </span>
        </div>

        <div className="study-task-list">
          {tasks.map((task) => {
            const Icon = task.icon;

            return (
              <div
                className={`study-task ${task.completed ? "completed" : ""}`}
                key={task.id}
              >
                <div className={`task-icon ${task.color}`}>
                  <Icon size={20} />
                </div>

                <div className="task-details">
                  <h4>{task.title}</h4>
                  <p>{task.topic}</p>
                  <span>
                    <Clock3 size={12} />
                    {task.duration}
                  </span>
                </div>

                <label className="task-checkbox">
                  <input
                    type="checkbox"
                    checked={!!task.completed}
                    onChange={() => toggleTask(task.id)}
                  />
                  <span>
                    {task.completed ? "Done" : "Mark done"}
                  </span>
                </label>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default StudyPlan;
