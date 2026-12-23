
import { ArrowRight, BookOpen } from "lucide-react";
import "./ContinueLearning.css";

function ContinueLearning() {
  return (
    <section className="continue-section">
      <div className="section-heading">
        <h2>Continue Learning</h2>
        <p>Pick up right where you left off.</p>
      </div>

      <div className="learning-card">
        <div className="learning-card-top">
          <div className="learning-category">
            <BookOpen size={15} />
            <span>Computer Science</span>
          </div>
          <span className="last-studied">Last studied: Yesterday</span>
        </div>

        <h3>Database Management System</h3>
        <p className="learning-topic">Chapter 04 · Normalization</p>

        <div className="learning-progress-info">
          <span>Course progress</span>
          <strong>65%</strong>
        </div>

        <div className="learning-progress-bar">
          <div className="learning-progress-fill"></div>
        </div>

        <button className="continue-btn">
          Continue Learning
          <ArrowRight size={16} />
        </button>
      </div>
    </section>
  );
}

export default ContinueLearning;
