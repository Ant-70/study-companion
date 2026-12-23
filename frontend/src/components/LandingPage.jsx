import { useState, useEffect, useRef } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  GitBranch,
  BookOpen,
  Briefcase,
  BarChart3,
  Brain,
  Library,
  Map,
  Activity,
  MessageCircle,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Heart,
  ArrowRight,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import {
  BunnyMascot,
  TapeStrip,
  PaperclipDoodle,
  SpiralRings,
  HandUnderline,
  MiniStarsDoodle,
  PaperPlaneDoodle,
  PottedPlantDoodle,
  FlowerDoodle,
} from "./NotebookDoodles";
import "./LandingPage.css";

const SLIDES = [
  { id: "home", label: "How it works" },
  { id: "problem", label: "Problem" },
  { id: "features", label: "Features" },
  { id: "why", label: "Why EduSphere" },
  { id: "about", label: "About" },
];

const PROBLEM_POINTS = [
  {
    num: "01",
    title: "Too many scattered tabs",
    desc: "Notes in one app, roadmaps in a spreadsheet, tutorials in bookmarks, and deadlines everywhere else.",
  },
  {
    num: "02",
    title: "Generic AI forgets you",
    desc: "Starting every chat by re-explaining your degree, goals, strengths, and weak topics wastes energy.",
  },
  {
    num: "03",
    title: "Unclear next step",
    desc: "Students collect dozens of courses without knowing which milestone actually moves them toward their target role.",
  },
  {
    num: "04",
    title: "Hidden skill gaps",
    desc: "It's hard to see whether you're ready for internships or capstones until interview week arrives.",
  },
];

const FEATURES = [
  {
    icon: MessageCircle,
    tone: "blue",
    title: "Central AI Assistant",
    desc: "One calm, ChatGPT-style conversation powered by EduSphere AI.",
  },
  {
    icon: GitBranch,
    tone: "lavender",
    title: "Smart Orchestrator",
    desc: "Auto mode picks the right agents in parallel — or choose a single specialist anytime.",
  },
  {
    icon: Library,
    tone: "peach",
    title: "My Library",
    desc: "Courses, tutorials, and docs recommended by your Learning Agent or saved straight from chat.",
  },
  {
    icon: Map,
    tone: "sage",
    title: "My Roadmap",
    desc: "Interactive phases and checkable milestones that keep your progress live everywhere.",
  },
  {
    icon: Activity,
    tone: "blue",
    title: "Agent Activity",
    desc: "Transparent monitor showing active tasks, parallel progress, findings, and combined results.",
  },
  {
    icon: Brain,
    tone: "yellow",
    title: "Student Memory",
    desc: "Remembers your career goal, pace, strengths, and gaps so advice stays personal.",
  },
];

function LandingPage() {
  const { openAuth } = useApp();
  const [index, setIndex] = useState(0);
  const dragStartX = useRef(null);

  const goPrev = () => setIndex((i) => Math.max(0, i - 1));
  const goNext = () => setIndex((i) => Math.min(SLIDES.length - 1, i + 1));

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const handlePointerDown = (e) => {
    if (e.target.closest("button, a")) return;
    dragStartX.current = e.clientX;
  };

  const handlePointerUp = (e) => {
    if (dragStartX.current === null) return;
    const delta = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (delta < -65) goNext();
    if (delta > 65) goPrev();
  };

  return (
    <div className="landing-shell">
      {/* Subtle background doodles */}
      <PaperPlaneDoodle className="land-doodle-plane" />
      <PottedPlantDoodle className="land-doodle-plant" size={76} />

      {/* Top Navigation */}
      <header className="landing-nav">
        <button
          type="button"
          className="landing-brand"
          onClick={() => setIndex(0)}
        >
          <BunnyMascot size={42} />
          <div className="landing-brand-text">
            <strong>EduSphere AI</strong>
            <span className="hand-note">study notebook</span>
          </div>
        </button>

        <nav className="landing-slide-nav" aria-label="Landing sections">
          {SLIDES.map((s, i) => (
            <button
              type="button"
              key={s.id}
              className={`land-nav-pill ${index === i ? "active" : ""}`}
              onClick={() => setIndex(i)}
            >
              {s.label}
            </button>
          ))}
        </nav>

        <div className="landing-auth-actions">
          <button
            type="button"
            className="land-btn-ghost"
            onClick={() => openAuth("login")}
          >
            Log in
          </button>
          <button
            type="button"
            className="land-btn-primary"
            onClick={() => openAuth("signup")}
          >
            Sign up
          </button>
        </div>
      </header>

      {/* Swipe / Slide Stage with Left & Right arrows */}
      <main
        className="landing-stage"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        {/* Left Arrow */}
        <button
          type="button"
          className="slide-arrow slide-arrow-left"
          onClick={goPrev}
          disabled={index === 0}
          aria-label="Previous slide"
        >
          <ChevronLeft size={24} />
        </button>

        {/* Horizontal Slide Viewport */}
        <div className="slides-viewport">
          <div
            className="slides-track"
            style={{ transform: `translateX(-${index * 100}%)` }}
          >
            {/* SLIDE 1 — Hero & How It Works */}
            <section className="land-slide" aria-label="How EduSphere AI works">
              <div className="slide-inner hero-slide-grid">
                <div className="hero-slide-copy">
                  <div className="land-eyebrow-row">
                    <span className="hand-note land-eyebrow">meet your calm ai companion</span>
                    <MiniStarsDoodle />
                  </div>
                  <h1>
                    One gentle notebook for your entire{" "}
                    <span className="underlined-word">
                      student journey.
                      <HandUnderline width={210} color="#9bc0d6" className="hero-underline" />
                    </span>
                  </h1>
                  <p className="land-lead">
                    EduSphere AI brings your AI Assistant, learning resources, career roadmap,
                    and skill insights together — coordinated behind the scenes by a team
                    of specialized agents that remember your goals.
                  </p>

                  <div className="land-cta-row">
                    <button
                      type="button"
                      className="land-btn-primary lg"
                      onClick={() => openAuth("signup")}
                    >
                      <Sparkles size={16} />
                      <span>Start free notebook</span>
                    </button>
                    <button
                      type="button"
                      className="land-btn-ghost lg"
                      onClick={() => setIndex(1)}
                    >
                      <span>See how it works</span>
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>

                <div className="hero-slide-visual">
                  <div className="land-mascot-stage">
                    <div className="mascot-speech-bubble hand-note">
                      You&apos;ve got this!
                    </div>
                    <BunnyMascot size={142} />
                  </div>

                  {/* How it works card */}
                  <div className="how-card notebook-card">
                    <TapeStrip />
                    <span className="hand-note how-title">how EduSphere AI works</span>
                    <div className="how-steps">
                      <div className="how-step">
                        <span className="how-num">01</span>
                        <div>
                          <strong>Ask one question</strong>
                          <p>Use Auto mode or pick a specific agent right in chat.</p>
                        </div>
                      </div>
                      <div className="how-step">
                        <span className="how-num">02</span>
                        <div>
                          <strong>Orchestrator coordinates</strong>
                          <p>Learning, Career, Skill Analysis & Memory work in parallel.</p>
                        </div>
                      </div>
                      <div className="how-step">
                        <span className="how-num">03</span>
                        <div>
                          <strong>Act in one place</strong>
                          <p>Save resources to Library, check milestones, stay calm.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* SLIDE 2 — The Problem */}
            <section className="land-slide" aria-label="The Problem">
              <div className="slide-inner">
                <div className="slide-header-center">
                  <span className="hand-note land-eyebrow">the problem we noticed</span>
                  <h2>Studying shouldn&apos;t feel like juggling ten tabs.</h2>
                  <p className="land-lead centered">
                    Most students aren&apos;t missing effort — they&apos;re missing one
                    quiet workspace that connects what they study today to where they want
                    to go tomorrow.
                  </p>
                </div>

                <div className="problem-notebook notebook-card notebook-card-ruled">
                  <SpiralRings count={5} />
                  <PaperclipDoodle side="right" />
                  <FlowerDoodle size={36} className="problem-flower" />

                  <div className="problem-grid">
                    {PROBLEM_POINTS.map((item) => (
                      <div className="problem-row" key={item.num}>
                        <span className="problem-icon">
                          <AlertTriangle size={16} />
                        </span>
                        <div>
                          <div className="problem-title-line">
                            <span className="hand-note problem-num">{item.num}</span>
                            <h3>{item.title}</h3>
                          </div>
                          <p>{item.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* SLIDE 3 — Features */}
            <section className="land-slide" aria-label="Features">
              <div className="slide-inner">
                <div className="slide-header-center">
                  <span className="hand-note land-eyebrow">everything inside EduSphere AI</span>
                  <h2>Thoughtful tools, one calm notebook.</h2>
                  <p className="land-lead centered">
                    No noisy dashboards or clutter — just the features that genuinely help
                    you learn, plan, and track your progress.
                  </p>
                </div>

                <div className="features-grid">
                  {FEATURES.map((feat, i) => {
                    const Icon = feat.icon;
                    return (
                      <article className="feat-card notebook-card" key={feat.title}>
                        {i === 1 && <TapeStrip />}
                        <div className={`feat-icon ${feat.tone}`}>
                          <Icon size={19} />
                        </div>
                        <h3>{feat.title}</h3>
                        <p>{feat.desc}</p>
                      </article>
                    );
                  })}
                </div>
              </div>
            </section>

              {/* SLIDE 4 — Why Use EduSphere AI */}
            <section className="land-slide" aria-label="Why use EduSphere AI">
              <div className="slide-inner">
                <div className="slide-header-center">
                  <span className="hand-note land-eyebrow">why choose EduSphere AI</span>
                  <h2>Built to feel calm, personal, and genuinely helpful.</h2>
                </div>

                <div className="compare-grid">
                  <div className="compare-card notebook-card muted-card">
                    <span className="compare-label hand-note">without EduSphere AI</span>
                    <ul>
                      <li>
                        <XCircle size={16} />
                        <span>Repeating your goals in every new AI chat</span>
                      </li>
                      <li>
                        <XCircle size={16} />
                        <span>Disconnected bookmarks, planners, and docs</span>
                      </li>
                      <li>
                        <XCircle size={16} />
                        <span>Unsure which skill actually matters next</span>
                      </li>
                      <li>
                        <XCircle size={16} />
                        <span>Overwhelming SaaS clutter that kills focus</span>
                      </li>
                    </ul>
                  </div>

                  <div className="compare-card notebook-card highlight-card">
                    <TapeStrip />
                    <PaperclipDoodle side="right" />
                    <span className="compare-label hand-note accent">with EduSphere AI</span>
                    <ul>
                      <li>
                        <CheckCircle2 size={16} />
                        <span>Persistent Student Memory personalizes every reply</span>
                      </li>
                      <li>
                        <CheckCircle2 size={16} />
                        <span>One Assistant uniting Learning, Career & Skill agents</span>
                      </li>
                      <li>
                        <CheckCircle2 size={16} />
                        <span>Live Roadmap & My Library updated straight from chat</span>
                      </li>
                      <li>
                        <CheckCircle2 size={16} />
                        <span>Cozy paper notebook UI designed for peaceful study</span>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="agent-trio-strip">
                  <span className="agent-pill learning">
                    <BookOpen size={12} /> Learning Agent
                  </span>
                  <span className="agent-pill career">
                    <Briefcase size={12} /> Career Agent
                  </span>
                  <span className="agent-pill skill">
                    <BarChart3 size={12} /> Skill Analysis Agent
                  </span>
                  <span className="agent-pill orchestrator">
                    <GitBranch size={12} /> Orchestrator
                  </span>
                  <span className="agent-pill memory">
                    <Brain size={12} /> Student Memory
                  </span>
                </div>
              </div>
            </section>

              {/* SLIDE 5 — About & Call to Action */}
            <section className="land-slide" aria-label="About EduSphere AI">
              <div className="slide-inner about-slide-inner">
                <div className="about-card notebook-card">
                  <TapeStrip />
                  <PaperclipDoodle side="right" />

                  <div className="about-top">
                    <BunnyMascot size={92} />
                    <div>
                      <span className="hand-note land-eyebrow">about EduSphere AI</span>
                      <h2>Big journeys begin with small, steady steps.</h2>
                    </div>
                  </div>

                  <p className="about-copy">
                    <strong>EduSphere AI</strong> was created as the opposite of stressful
                    productivity apps. Instead of loud charts and endless pop-ups, it
                    feels like opening your favorite cream notebook on a quiet desk — with
                    a smart team of AI agents ready to help whenever you need clarity.
                  </p>

                  <div className="about-pillars">
                    <div className="pillar-note">
                      <span className="hand-note">01 · student-first</span>
                      <p>Everything revolves around one simple conversation.</p>
                    </div>
                    <div className="pillar-note">
                      <span className="hand-note">02 · transparent ai</span>
                      <p>Peek inside Agent Activity anytime to see how answers form.</p>
                    </div>
                    <div className="pillar-note">
                      <span className="hand-note">03 · calm craft</span>
                      <p>Soft colors, legible type, and room to think clearly.</p>
                    </div>
                  </div>

                  <div className="about-cta-bar">
                    <button
                      type="button"
                      className="land-btn-primary lg"
                      onClick={() => openAuth("signup")}
                    >
                      <Heart size={15} />
                      <span>Create your EduSphere AI account</span>
                    </button>
                    <button
                      type="button"
                      className="land-btn-ghost lg"
                      onClick={() => openAuth("login")}
                    >
                      Log in to existing notebook
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* Right Arrow */}
        <button
          type="button"
          className="slide-arrow slide-arrow-right"
          onClick={goNext}
          disabled={index === SLIDES.length - 1}
          aria-label="Next slide"
        >
          <ChevronRight size={24} />
        </button>
      </main>

      {/* Bottom Slide Dots + Copyright Footer */}
      <footer className="landing-footer">
        <div className="land-copyright">
          © 2026 <strong>EduSphere AI</strong> · All rights reserved.
        </div>

        <div className="slide-dots" role="tablist" aria-label="Slide pagination">
          {SLIDES.map((s, i) => (
            <button
              type="button"
              key={s.id}
              role="tab"
              aria-selected={index === i}
              aria-label={`Go to ${s.label}`}
              className={`slide-dot ${index === i ? "active" : ""}`}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>

        <div className="land-footer-links">
          <button type="button" onClick={() => setIndex(2)}>
            Features
          </button>
          <button type="button" onClick={() => setIndex(4)}>
            About
          </button>
          <button type="button" onClick={() => openAuth("login")}>
            Log in
          </button>
          <span className="land-slide-counter">
            {index + 1} / {SLIDES.length}
          </span>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
