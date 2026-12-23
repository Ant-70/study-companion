export const AGENT_META = {
  auto: {
    id: "auto",
    name: "Auto",
    shortName: "Auto",
    description: "Orchestrator selects all relevant agents",
    tone: "auto",
  },
  orchestrator: {
    id: "orchestrator",
    name: "Orchestrator Agent",
    shortName: "Orchestrator",
    description: "Plans tasks, delegates agents & combines answers",
    tone: "orchestrator",
  },
  learning: {
    id: "learning",
    name: "Learning Agent",
    shortName: "Learning",
    description: "Explanations, study plans & curated resources",
    tone: "learning",
  },
  career: {
    id: "career",
    name: "Career Agent",
    shortName: "Career",
    description: "Roadmaps, projects, internships & interviews",
    tone: "career",
  },
  skill: {
    id: "skill",
    name: "Skill Analysis Agent",
    shortName: "Skill Analysis",
    description: "Readiness checks, gaps & prerequisite audits",
    tone: "skill",
  },
  memory: {
    id: "memory",
    name: "Student Memory",
    shortName: "Memory",
    description: "Goals, pace, strengths & past sessions",
    tone: "memory",
  },
};

export const INITIAL_PROFILE = {
  name: "Aarav Mehta",
  avatarInitial: "A",
  major: "B.Tech Computer Science",
  year: "3rd Year Undergraduate",
  careerGoal: "Full-Stack AI Engineer",
  careerSummary: "Building reliable web apps paired with practical LLM & data workflows.",
  targetTimeline: "August 2027",
  weeklyGoalHours: 14,
  streakDays: 6,
  todayStudyMinutes: 150,
  defaultAgentMode: "auto",
  autoSaveRecommended: false,
  showOrchestrationNotes: true,
  notifyAgentDone: true,
  notifyMilestoneDue: true,
  notifyWeeklyDigest: false,
};

export const INITIAL_ROADMAP_PHASES = [
  {
    id: "phase-1",
    phaseLabel: "Phase 01",
    title: "CS & Web Foundations",
    timeline: "Completed · Sept–Oct",
    focus: "Solidify TypeScript, SQL modeling, and REST API patterns.",
    tasks: [
      { id: "rm-1", title: "Relational Schema & Normalization", subject: "DBMS", due: "Done", duration: "3h", completed: true },
      { id: "rm-2", title: "Modern React Hooks & State Flow", subject: "Frontend", due: "Done", duration: "4h", completed: true },
      { id: "rm-3", title: "Build REST API with Express / FastAPI", subject: "Backend", due: "Done", duration: "5h", completed: true },
    ],
  },
  {
    id: "phase-2",
    phaseLabel: "Phase 02",
    title: "Applied AI & Data Layer",
    timeline: "In Progress · Current Focus",
    focus: "Bridge full-stack skills with embeddings, RAG, and evaluation.",
    tasks: [
      { id: "rm-4", title: "Vector Embeddings & Semantic Search Lab", subject: "Applied AI", due: "Tomorrow", duration: "1h 15m", completed: false, today: true },
      { id: "rm-5", title: "Indexing & Query Plans in PostgreSQL", subject: "DBMS", due: "In 2 days", duration: "45 min", completed: false, today: true },
      { id: "rm-6", title: "Prompt Evaluation & Guardrail Rubric", subject: "AI Engineering", due: "In 4 days", duration: "1h", completed: false, today: true },
      { id: "rm-7", title: "Python Asyncio for Streaming APIs", subject: "Backend", due: "Completed", duration: "2h", completed: true },
    ],
  },
  {
    id: "phase-3",
    phaseLabel: "Phase 03",
    title: "Capstone & Portfolio Proof",
    timeline: "Upcoming · Jan–Mar",
    focus: "Ship one deployed AI product with measurable latency & accuracy.",
    tasks: [
      { id: "rm-8", title: "Design & Scope Study Notes RAG Assistant", subject: "System Design", due: "In 10 days", duration: "2h", completed: false },
      { id: "rm-9", title: "Deploy Backend + Pgvector Pipeline", subject: "Cloud", due: "In 3 weeks", duration: "4h", completed: false },
      { id: "rm-10", title: "Write Case Study & Architecture Diagram", subject: "Portfolio", due: "In 4 weeks", duration: "2h", completed: false },
    ],
  },
  {
    id: "phase-4",
    phaseLabel: "Phase 04",
    title: "Interview & Internship Readiness",
    timeline: "Planned · Apr–Aug",
    focus: "Convert project depth into confident technical interviews.",
    tasks: [
      { id: "rm-11", title: "DSA Pattern Sprint (Graphs & DP)", subject: "DSA", due: "Next Month", duration: "6h", completed: false },
      { id: "rm-12", title: "Mock Full-Stack AI System Design", subject: "Interviews", due: "Next Month", duration: "2h", completed: false },
    ],
  },
];

export const INITIAL_LIBRARY = [
  {
    id: "res-1",
    title: "PostgreSQL & pgvector Quickstart Guide",
    type: "Documentation",
    source: "pgvector Docs",
    duration: "35 min read",
    skillTag: "Applied AI",
    origin: "recommended",
    saved: true,
    status: "in_progress",
    summary: "Store, index, and query embeddings directly inside PostgreSQL with HNSW and cosine distance.",
    recommendedBy: "Learning Agent",
    note: "Pairs directly with Phase 02 Vector Search lab.",
  },
  {
    id: "res-2",
    title: "Building Production RAG Systems",
    type: "Course",
    source: "DeepLearning.AI",
    duration: "2h 15m",
    skillTag: "AI Engineering",
    origin: "recommended",
    saved: true,
    status: "not_started",
    summary: "Hands-on walkthrough of chunking strategies, retrieval tuning, and grounded evaluation metrics.",
    recommendedBy: "Learning Agent",
    note: "Suggested after Skill Analysis flagged evaluation gaps.",
  },
  {
    id: "res-3",
    title: "FastAPI Streaming Responses with Asyncio",
    type: "Tutorial",
    source: "FastAPI Official",
    duration: "40 min",
    skillTag: "Backend",
    origin: "recommended",
    saved: false,
    status: "not_started",
    summary: "Stream token-by-token AI replies cleanly using Server-Sent Events and async generators.",
    recommendedBy: "Learning Agent",
    note: "Great foundation for responsive chat interfaces.",
  },
  {
    id: "res-4",
    title: "Database Indexing & EXPLAIN ANALYZE",
    type: "Tutorial",
    source: "Use The Index, Luke",
    duration: "50 min",
    skillTag: "DBMS",
    origin: "saved",
    saved: true,
    status: "completed",
    summary: "Practical mental model for B-tree indexes, composite keys, and avoiding sequential scans.",
    recommendedBy: "Saved from AI Chat",
    note: "Reviewed before DBMS Chapter 04 quiz.",
  },
  {
    id: "res-5",
    title: "Full-Stack AI Engineer Portfolio Checklist",
    type: "Article",
    source: "EduSphere Career Desk",
    duration: "15 min read",
    skillTag: "Career",
    origin: "recommended",
    saved: false,
    status: "not_started",
    summary: "What hiring managers look for in student AI projects: evals, trade-offs, and live demos.",
    recommendedBy: "Career Agent",
    note: "Useful before scoping your capstone README.",
  },
  {
    id: "res-6",
    title: "TypeScript Patterns for React 19 Apps",
    type: "Documentation",
    source: "React Docs",
    duration: "45 min read",
    skillTag: "Frontend",
    origin: "saved",
    saved: true,
    status: "in_progress",
    summary: "Clean typing for context hooks, async transitions, and reusable UI primitives.",
    recommendedBy: "Saved from AI Chat",
    note: "Keep open while building capstone UI.",
  },
];

export const INITIAL_MEMORIES = [
  {
    id: "mem-1",
    category: "Goal",
    label: "Target career pathway",
    value: "Full-Stack AI Engineer internship by Summer 2027, focusing on React + Python/FastAPI + RAG.",
    updatedAt: "Updated 2 days ago",
    source: "Profile & Career Agent",
  },
  {
    id: "mem-2",
    category: "Preference",
    label: "Preferred learning style",
    value: "Learns best through small hands-on builds followed by concise conceptual summaries.",
    updatedAt: "Updated 3 days ago",
    source: "Student Memory",
  },
  {
    id: "mem-3",
    category: "Strength",
    label: "Strongest technical areas",
    value: "React components, REST API design, SQL joins & normalization (scoring ~82% readiness).",
    updatedAt: "Updated yesterday",
    source: "Skill Analysis Agent",
  },
  {
    id: "mem-4",
    category: "Skill Gap",
    label: "Current priority gaps",
    value: "Vector retrieval evaluation, query indexing plans, and dynamic programming patterns.",
    updatedAt: "Updated today",
    source: "Skill Analysis Agent",
  },
  {
    id: "mem-5",
    category: "Schedule",
    label: "Weekly study rhythm",
    value: "Prefers 90-minute evening blocks on Tue/Thu/Sat and light Sunday reviews.",
    updatedAt: "Updated 5 days ago",
    source: "Student Memory",
  },
];

export const INITIAL_SKILLS = [
  { name: "React & JavaScript", level: 84, target: 90, group: "Frontend" },
  { name: "SQL & Schema Design", level: 78, target: 85, group: "Data" },
  { name: "Python & FastAPI", level: 68, target: 85, group: "Backend" },
  { name: "LLM / RAG Pipelines", level: 46, target: 80, group: "Applied AI" },
  { name: "Model Evaluation", level: 34, target: 75, group: "Applied AI" },
  { name: "DSA & Problem Solving", level: 61, target: 85, group: "Core CS" },
];

export const WEEKLY_STUDY_DATA = [
  { day: "Mon", hours: 1.5 },
  { day: "Tue", hours: 2.5 },
  { day: "Wed", hours: 1.2 },
  { day: "Thu", hours: 3.0 },
  { day: "Fri", hours: 2.0 },
  { day: "Sat", hours: 2.6 },
  { day: "Sun", hours: 0.7 },
];

export const INITIAL_AGENT_RUNS = [
  {
    id: "run-seed-1",
    query: "How should I prepare this week to get closer to a Full-Stack AI Engineer internship?",
    mode: "auto",
    timestamp: "Today, 9:40 AM",
    status: "completed",
    selectedAgents: ["learning", "career", "skill"],
    memoryReferenced: [
      "Goal: Full-Stack AI Engineer internship by Summer 2027",
      "Skill Gap: RAG evaluation & PostgreSQL indexing",
      "Schedule: 90-min evening blocks Tue/Thu/Sat",
    ],
    orchestratorPlan:
      "Detected a multi-part pathway planning request. Assigned Skill Analysis to check current readiness, Career Agent to prioritize high-signal portfolio milestones, and Learning Agent to select matching resources.",
    tasks: [
      {
        agent: "skill",
        title: "Audit readiness against target role",
        status: "completed",
        progress: 100,
        durationMs: 920,
        finding: "Strong frontend/SQL base (78–84%). Largest leverage is RAG pipelines (46%) and evaluation (34%).",
      },
      {
        agent: "career",
        title: "Map internship-ready milestone sequence",
        status: "completed",
        progress: 100,
        durationMs: 1140,
        finding: "Recommend shipping one deployed Study Notes RAG app with latency metrics before March applications.",
      },
      {
        agent: "learning",
        title: "Curate focused week plan & docs",
        status: "completed",
        progress: 100,
        durationMs: 1310,
        finding: "Paired pgvector Quickstart with DeepLearning.AI RAG course across 3 evening sessions.",
      },
    ],
    combinedResult:
      "Combined a 3-session weekly study plan anchored on vector search + evaluation, aligned directly with your Summer 2027 internship timeline.",
  },
  {
    id: "run-seed-2",
    query: "Check whether I am ready to start building my RAG capstone project.",
    mode: "skill",
    timestamp: "Yesterday, 6:15 PM",
    status: "completed",
    selectedAgents: ["skill"],
    memoryReferenced: [
      "Strength: React components & REST API design",
      "Skill Gap: Vector retrieval evaluation",
    ],
    orchestratorPlan:
      "Direct dispatch to Skill Analysis Agent (student-selected mode), grounded with Student Memory readiness scores.",
    tasks: [
      {
        agent: "skill",
        title: "Evaluate capstone prerequisites",
        status: "completed",
        progress: 100,
        durationMs: 840,
        finding: "Ready to start the backend scaffold now; spend one short session on chunking & cosine similarity first.",
      },
    ],
    combinedResult:
      "Clear green light to begin scoping the capstone while pairing it with a short retrieval-basics warm-up.",
  },
];

export const INITIAL_MESSAGES = [
  {
    id: "msg-welcome-1",
    role: "assistant",
    timestamp: "Today, 9:40 AM",
    mode: "auto",
    involvedAgents: ["orchestrator", "learning", "career", "skill", "memory"],
    orchestratorNote:
      "Orchestrator reviewed your active goal (Full-Stack AI Engineer) and synced insights from Learning, Career, Skill Analysis, and Student Memory.",
    agentFindings: [
      {
        agent: "skill",
        text: "Your React (84%) and SQL (78%) foundations are solid. Focus next on RAG pipelines (46%) and evaluation (34%).",
      },
      {
        agent: "career",
        text: "One deployed AI web app with documented eval metrics carries far more weight than three tutorial clones.",
      },
      {
        agent: "learning",
        text: "Picked a bite-sized pgvector guide and streaming tutorial aligned with your 90-minute evening blocks.",
      },
    ],
    memoryUsed: [
      "Goal: Full-Stack AI Engineer (Summer 2027)",
      "Preference: Hands-on builds + concise summaries",
    ],
    content: [
      "Welcome back, Aarav! I coordinated your agents this morning so everything stays lined up with your **Full-Stack AI Engineer** goal.",
      "Here is the cleanest focus for this week:",
      "• **First:** Complete the Vector Embeddings & Semantic Search lab (fits one 75-minute session).\n• **Next:** Add a quick indexing review in PostgreSQL so your queries stay fast.\n• **Then:** Draft a one-page scope for your Study Notes RAG capstone — hiring reviewers love measurable evals.",
      "Ask me anything like you would in ChatGPT, or switch the agent selector below if you want help from just one specialist.",
    ],
    resources: [
      {
        id: "res-1",
        title: "PostgreSQL & pgvector Quickstart Guide",
        type: "Documentation",
        source: "pgvector Docs",
        duration: "35 min read",
        skillTag: "Applied AI",
        summary: "Store, index, and query embeddings directly inside PostgreSQL.",
      },
    ],
  },
];

export const STUDY_TIPS = [
  {
    title: "Don't just reread. Build a tiny version.",
    description:
      "Turning a concept like embeddings into a 40-line script locks it into memory far faster than highlighting notes.",
  },
  {
    title: "Keep one notebook page for trade-offs.",
    description:
      "Jotting down why you picked PostgreSQL + pgvector over another tool gives you crisp answers during interviews.",
  },
  {
    title: "Close the loop before starting a new tab.",
    description:
      "Finish one small lab and tick off its milestone before collecting three more tutorials.",
  },
  {
    title: "Measure before you tune.",
    description:
      "Even 10 test questions in a spreadsheet will tell you more about your RAG app than guessing at prompts.",
  },
];

export const DASHBOARD_SHORTCUT_PROMPTS = [
  {
    label: "Build my weekly plan",
    prompt: "Create a focused 3-day study plan for my Full-Stack AI Engineer goal.",
    mode: "auto",
  },
  {
    label: "Find my skill gaps",
    prompt: "Analyze my current skill gaps before I start my RAG capstone.",
    mode: "skill",
  },
  {
    label: "Recommend tutorials",
    prompt: "Recommend the best concise tutorials for RAG evaluation and FastAPI streaming.",
    mode: "learning",
  },
  {
    label: "Internship readiness",
    prompt: "How can I make my portfolio stand out for AI engineering internships?",
    mode: "career",
  },
];
