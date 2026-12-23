import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { STUDY_TIPS } from "../data/mockData";
import { PencilDoodle } from "./NotebookDoodles";
import "./StudyTip.css";

function StudyTip() {
  const [currentTip, setCurrentTip] = useState(0);

  const nextTip = () => {
    setCurrentTip((previous) => (previous + 1) % STUDY_TIPS.length);
  };

  return (
    <section className="study-tip-section">
      <div className="study-tip-card notebook-card">
        <span className="quote-mark" aria-hidden="true">“</span>
        <div className="study-tip-body">
          <p className="study-tip-quote hand-note">
            {STUDY_TIPS[currentTip].title}
          </p>
          <p className="study-tip-desc">{STUDY_TIPS[currentTip].description}</p>
          <button type="button" className="next-tip-btn" onClick={nextTip}>
            Next note
            <ArrowRight size={13} />
          </button>
        </div>
        <PencilDoodle size={34} className="study-tip-pencil" />
      </div>
    </section>
  );
}

export default StudyTip;
