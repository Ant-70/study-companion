
import { useState } from "react";
import { Lightbulb, ArrowRight } from "lucide-react";
import "./StudyTip.css";

const tips = [
  {
    title: "Don't just reread. Test yourself.",
    description:
      "Active recall helps you identify what you actually remember instead of what merely looks familiar.",
  },
  {
    title: "Take short breaks between sessions.",
    description:
      "A short break after focused work can help you return with better attention.",
  },
  {
    title: "Break big topics into smaller tasks.",
    description:
      "Small, clear goals make difficult subjects easier to approach and complete.",
  },
  {
    title: "Revise before moving to a new topic.",
    description:
      "A quick review of previous concepts helps strengthen your understanding.",
  },
];

function StudyTip() {
  const [currentTip, setCurrentTip] = useState(0);

  const nextTip = () => {
    setCurrentTip((previous) => (previous + 1) % tips.length);
  };

  return (
    <section className="study-tip-section">
      <div className="study-tip-card">
        <div className="study-tip-heading">
          <div className="study-tip-icon">
            <Lightbulb size={20} />
          </div>
          <span>A LITTLE STUDY REMINDER</span>
        </div>

        <h3>{tips[currentTip].title}</h3>

        <p>{tips[currentTip].description}</p>

        <button className="next-tip-btn" onClick={nextTip}>
          Next tip
          <ArrowRight size={15} />
        </button>
      </div>
    </section>
  );
}

export default StudyTip;
