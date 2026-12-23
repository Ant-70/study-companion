import { Sparkles, BookOpen, Briefcase, BarChart3 } from "lucide-react";
import "./AgentSelector.css";

const OPTIONS = [
  { id: "auto", label: "Auto", hint: "All relevant agents", icon: Sparkles, tone: "auto" },
  { id: "learning", label: "Learning Agent", hint: "Concepts & resources", icon: BookOpen, tone: "learning" },
  { id: "career", label: "Career Agent", hint: "Goals & portfolios", icon: Briefcase, tone: "career" },
  { id: "skill", label: "Skill Analysis Agent", hint: "Gaps & readiness", icon: BarChart3, tone: "skill" },
];

function AgentSelector({ value, onChange, compact = false }) {
  return (
    <div
      className={`agent-selector ${compact ? "compact" : ""}`}
      role="radiogroup"
      aria-label="Choose AI agent mode"
    >
      {OPTIONS.map((opt) => {
        const Icon = opt.icon;
        const active = value === opt.id;
        return (
          <button
            type="button"
            key={opt.id}
            role="radio"
            aria-checked={active}
            className={`agent-select-btn ${opt.tone} ${active ? "active" : ""}`}
            onClick={() => onChange(opt.id)}
            title={opt.hint}
          >
            <Icon size={compact ? 14 : 15} strokeWidth={2} />
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default AgentSelector;
