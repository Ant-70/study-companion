import { useState } from "react";
import {
  Bot,
  Send,
  BookOpen,
  FileText,
  Brain,
  Lightbulb,
  Sparkles,
} from "lucide-react";

import "./AIStudyAssistant.css";

const suggestions = [
  {
    icon: BookOpen,
    title: "Explain a topic",
    description: "Understand difficult concepts",
    prompt: "Explain a difficult topic to me.",
  },
  {
    icon: FileText,
    title: "Summarise notes",
    description: "Get short and clear summaries",
    prompt: "Help me summarise my study notes.",
  },
  {
    icon: Brain,
    title: "Generate questions",
    description: "Test your knowledge",
    prompt: "Generate practice questions for me.",
  },
  {
    icon: Lightbulb,
    title: "Solve a doubt",
    description: "Get help with your questions",
    prompt: "I have a doubt I would like to solve.",
  },
];

function AIStudyAssistant() {
  const [message, setMessage] = useState("");

  return (
    <div className="ai-assistant-page">

      <div className="ai-page-heading">
        <div>
          <h1>AI Study Assistant</h1>
          <p>Your personal companion for smarter learning.</p>
        </div>

        <div className="ai-heading-icon">
          <Sparkles size={22} />
        </div>
      </div>

      <div className="ai-chat-container">

        <div className="ai-welcome">
          <div className="ai-bot-icon">
            <Bot size={28} />
          </div>

          <h2>Hello! Ready to learn something new?</h2>

          <p>
            I'm here to help you understand concepts,
            clear doubts and make studying easier.
          </p>
        </div>

        <div className="ai-suggestions">
          <h3>How can I help you today?</h3>

          <div className="ai-suggestions-grid">
            {suggestions.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  className="ai-suggestion-card"
                  key={item.title}
                  onClick={() => setMessage(item.prompt)}
                >
                  <div className="suggestion-icon">
                    <Icon size={20} />
                  </div>

                  <div>
                    <h4>{item.title}</h4>
                    <p>{item.description}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="ai-input-area">
          <textarea
            placeholder="Ask me anything about your studies..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={2}
          />

          <button
            className="ai-send-btn"
            disabled={!message.trim()}
            title="AI integration coming soon"
          >
            <Send size={18} />
          </button>
        </div>

        <p className="ai-input-note">
          Your learning journey, one question at a time.
        </p>

      </div>
    </div>
  );
}

export default AIStudyAssistant;