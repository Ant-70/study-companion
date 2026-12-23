import { useState } from "react";
import { Lightbulb, ArrowRight } from "lucide-react";
import { STUDY_TIPS } from "../data/mockData";
import { TapeStrip } from "./NotebookDoodles";
import "./StudyTip.css";

function StudyTip() {
  const [currentTip, setCurrentTip] = useState(0);

  const nextTip = () => {
    setCurrentTip((previous) => (previous + 1) % STUDY_TIPS.length);
  };

  return (
    <section className="study-tip-section">
      <div className="study-tip-card notebook-card">
        <TapeStrip />
        <div className="study-tip-heading">
          <div className="study-tip-icon">
            <Lightbulb size={18} />
          </div>
          <span className="hand-note">a little notebook reminder</span>
        </div>

        <h3>{STUDY_TIPS[currentTip].title}</h3>

        <p>{STUDY_TIPS[currentTip].description}</p>

        <button type="button" className="next-tip-btn" onClick={nextTip}>
          Next note
          <ArrowRight size={14} />
        </button>
      </div>
    </section>
  );
}

export default StudyTip;
