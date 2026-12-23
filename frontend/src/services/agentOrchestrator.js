/**
 * Frontend-only simulation of EduSphere AI's multi-agent Orchestrator.
 * Given a student's prompt, selected agent mode, and current memory/profile,
 * it decides which agents to run, generates parallel task metadata,
 * findings, recommended resources, and a unified assistant response.
 */

export function planOrchestration(query, mode = "auto", profile, memories = []) {
  const q = query.toLowerCase();

  let selectedAgents = [];
  let orchestratorPlan;

  if (mode !== "auto") {
    selectedAgents = [mode];
    const labelMap = {
      learning: "Learning Agent",
      career: "Career Agent",
      skill: "Skill Analysis Agent",
    };
    orchestratorPlan = `Student selected ${labelMap[mode]} directly. Orchestrator routed the prompt to ${labelMap[mode]} with relevant Student Memory context.`;
  } else {
    const wantsLearning =
      /(learn|explain|study|tutorial|course|doc|resource|summarize|summarise|rag|fastapi|sql|react|embedding|normalize|normaliz|concept|quiz|practice|plan|week)/.test(q);
    const wantsCareer =
      /(career|job|intern|resume|portfolio|interview|project|capstone|role|hire|company|roadmap|salary)/.test(q);
    const wantsSkill =
      /(skill|gap|weak|strong|ready|readiness|assess|score|level|improve|missing|prerequisite|check|analyze|analyse)/.test(q);

    if (wantsLearning) selectedAgents.push("learning");
    if (wantsCareer) selectedAgents.push("career");
    if (wantsSkill) selectedAgents.push("skill");

    // Broad or conversational queries engage the full coordinated trio
    if (selectedAgents.length === 0) {
      selectedAgents = ["learning", "career", "skill"];
    } else if (/(plan|week|prepare|how should i|roadmap|next step)/.test(q)) {
      selectedAgents = ["learning", "career", "skill"];
    }

    const names = selectedAgents.map((a) =>
      a === "learning"
        ? "Learning Agent"
        : a === "career"
        ? "Career Agent"
        : "Skill Analysis Agent"
    );

    orchestratorPlan =
      selectedAgents.length === 3
        ? `Analyzed the question as a cross-cutting pathway request. Delegated tasks in parallel to ${names.join(", ")}, then synthesized one cohesive notebook reply.`
        : `Identified the core intent and assigned ${names.join(" + ")} in parallel while grounding context in Student Memory.`;
  }

  // Pick relevant memories
  const memoryReferenced = memories
    .filter((m) => {
      if (m.category === "Goal") return true;
      if (selectedAgents.includes("skill") && (m.category === "Skill Gap" || m.category === "Strength")) return true;
      if (selectedAgents.includes("learning") && (m.category === "Preference" || m.category === "Schedule")) return true;
      return false;
    })
    .slice(0, 3)
    .map((m) => `${m.category}: ${m.label}`);

  // Build tasks per selected agent
  const tasks = selectedAgents.map((agent) => {
    if (agent === "learning") {
      return {
        agent: "learning",
        title: /explain|what is|how does/.test(q)
          ? "Draft clear explanation & analogies"
          : "Curate study steps & matching resources",
        status: "running",
        progress: 12,
        durationMs: 1150,
        finding: buildLearningFinding(q),
      };
    }
    if (agent === "career") {
      return {
        agent: "career",
        title: /resume|portfolio|project/.test(q)
          ? "Evaluate portfolio signal & project angle"
          : `Align advice with ${profile?.careerGoal || "target role"}`,
        status: "running",
        progress: 10,
        durationMs: 1320,
        finding: buildCareerFinding(q, profile),
      };
    }
    return {
      agent: "skill",
      title: "Inspect mastery levels & prerequisite gaps",
      status: "running",
      progress: 15,
      durationMs: 980,
      finding: buildSkillFinding(q),
    };
  });

  const resources = pickResourcesForQuery(q, selectedAgents);
  const content = buildSynthesizedContent(q, selectedAgents, profile, mode);
  const combinedResult = buildCombinedSummary(selectedAgents, profile);

  return {
    selectedAgents,
    orchestratorPlan,
    memoryReferenced,
    tasks,
    resources,
    content,
    combinedResult,
    involvedAgents:
      mode === "auto"
        ? ["orchestrator", ...selectedAgents, "memory"]
        : ["orchestrator", ...selectedAgents, "memory"],
  };
}

function buildLearningFinding(q) {
  if (/rag|embedding|vector/.test(q)) {
    return "Structured a 3-step RAG path: chunking basics → pgvector indexing → 15-question grounded eval sheet.";
  }
  if (/sql|dbms|index|normal/.test(q)) {
    return "Mapped normalization & B-tree indexing into quick query-plan examples you can test in 30 minutes.";
  }
  if (/fastapi|stream|backend|api/.test(q)) {
    return "Selected FastAPI Server-Sent Events docs and a minimal async generator pattern for streaming chat.";
  }
  if (/dsa|graph|dp|dynamic/.test(q)) {
    return "Recommended a pattern-first loop: 2 template problems + 1 timed variation instead of random grinding.";
  }
  return "Prepared a compact, hands-on study sequence matched to your 90-minute evening study blocks.";
}

function buildCareerFinding(q, profile) {
  const goal = profile?.careerGoal || "Full-Stack AI Engineer";
  if (/resume|portfolio|project|capstone/.test(q)) {
    return `For ${goal} roles, emphasize architecture trade-offs, live demos, and measured retrieval accuracy in your README.`;
  }
  if (/interview|mock|system design/.test(q)) {
    return "Expect questions covering API latency, token streaming UX, fallback handling, and evaluation metrics.";
  }
  return `Linked every step back to ${goal} internship milestones so daily study directly compounds into proof of work.`;
}

function buildSkillFinding(q) {
  if (/rag|ai|eval/.test(q)) {
    return "Frontend (84%) & SQL (78%) are ready; focus effort on LLM/RAG Pipelines (46%) and Model Evaluation (34%).";
  }
  if (/dsa|algorithm|interview/.test(q)) {
    return "DSA & Problem Solving sits at 61% — steady progress on graphs and memoization unlocks medium rounds.";
  }
  return "Reviewed your 6 core skill tracks: your highest leverage upgrade this week is pairing applied AI with evaluation habits.";
}

function pickResourcesForQuery(q, selectedAgents) {
  if (!selectedAgents.includes("learning") && !selectedAgents.includes("career")) {
    return [];
  }

  const catalog = [
    {
      id: "res-gen-eval",
      title: "LLM Evaluation Handbook (Concise Starter)",
      type: "Guide",
      source: "Arize Learn",
      duration: "25 min read",
      skillTag: "AI Engineering",
      summary: "Practical rubric for faithfulness, context precision, and regression tests in RAG apps.",
      match: /(rag|eval|ai|capstone|gap|skill|plan|week)/,
    },
    {
      id: "res-gen-sse",
      title: "Streaming AI Responses with FastAPI + React",
      type: "Tutorial",
      source: "MDN & FastAPI",
      duration: "35 min",
      skillTag: "Backend",
      summary: "Clean Server-Sent Events setup for smooth, low-latency assistant replies.",
      match: /(fastapi|stream|backend|react|api|chat|learn)/,
    },
    {
      id: "res-gen-pg",
      title: "Visual Guide to PostgreSQL Indexing",
      type: "Documentation",
      source: "PostgreSQL Docs",
      duration: "30 min read",
      skillTag: "DBMS",
      summary: "Understand B-tree vs HNSW indexes and how to read EXPLAIN ANALYZE outputs.",
      match: /(sql|dbms|postgres|index|normal|vector|pgvector)/,
    },
    {
      id: "res-gen-resume",
      title: "Writing Strong AI Project Case Studies",
      type: "Article",
      source: "EduSphere Career Desk",
      duration: "12 min read",
      skillTag: "Career",
      summary: "Turn one student repo into a clear story with metrics, diagrams, and design decisions.",
      match: /(career|intern|resume|portfolio|interview|project|capstone|job)/,
    },
    {
      id: "res-gen-dp",
      title: "Dynamic Programming Patterns Cheat Sheet",
      type: "Tutorial",
      source: "NeetCode Notes",
      duration: "45 min",
      skillTag: "DSA",
      summary: "Visual state-transition framework for knapsack, grid, and subsequence questions.",
      match: /(dsa|dp|dynamic|graph|interview|algorithm)/,
    },
  ];

  const matched = catalog.filter((item) => item.match.test(q));
  const picks = matched.length > 0 ? matched.slice(0, 2) : [catalog[0], catalog[3]];
  return picks.map((item) => ({
    id: item.id,
    title: item.title,
    type: item.type,
    source: item.source,
    duration: item.duration,
    skillTag: item.skillTag,
    summary: item.summary,
  }));
}

function buildSynthesizedContent(q, selectedAgents, profile, mode) {
  const goal = profile?.careerGoal || "Full-Stack AI Engineer";
  const isSpecific = mode !== "auto";

  if (/rag|embedding|vector/.test(q)) {
    return [
      `Great question — here is a clear path grounded in your **${goal}** roadmap.`,
      "Think of a RAG pipeline in three small layers you can build one evening at a time:",
      "• **Ingestion:** Split notes by heading (~400–600 tokens with light overlap) and save embeddings in `pgvector`.\n• **Retrieval:** Fetch the top 4–6 chunks using cosine similarity and return source citations with every answer.\n• **Evaluation:** Keep a tiny list of 15 real student questions to check whether the right note chunk actually surfaced.",
      selectedAgents.includes("career")
        ? "On the **career side**, showing a before/after retrieval accuracy table in your README immediately separates your capstone from basic demo repos."
        : "Start small with 5 of your own class notes — once citations feel accurate, scaling up is easy.",
    ];
  }

  if (/intern|resume|portfolio|career|job/.test(q)) {
    return [
      `For **${goal}** internships, recruiters look for proof that you can ship reliable systems — not just call an API.`,
      "Here is how to sharpen your profile over the next few weeks:",
      "• **Lead with one flagship project:** Your Study Notes RAG Assistant works well because it mixes React UI polish, FastAPI streaming, and database indexing.\n• **Quantify your engineering choices:** Add p95 response latency, retrieval hit-rate on a small eval set, and a one-paragraph trade-off note.\n• **Keep your bullet points outcome-first:** Action + system built + measurable result.",
      isSpecific
        ? "Want to draft 2–3 resume bullets for a project you already have, or map out a capstone scope next?"
        : "I also checked your skill gaps so you know which technical details to deepen before interviews start.",
    ];
  }

  if (/gap|skill|weak|ready|assess/.test(q)) {
    return [
      "I checked your current skill snapshot against your **Full-Stack AI Engineer** target:",
      "• **Already strong:** React & JavaScript (**84%**), SQL & Schema Design (**78%**).\n• **Solid mid-range:** Python & FastAPI (**68%**), DSA & Problem Solving (**61%**).\n• **Highest-leverage gaps:** LLM / RAG Pipelines (**46%**) and Model Evaluation (**34%**).",
      "Good news: you do **not** need to wait before building. You can start scaffolding your capstone right now and plug the evaluation gap in parallel over two focused 60-minute sessions.",
      "I can turn those two gap areas into interactive milestones on your roadmap whenever you're ready.",
    ];
  }

  if (/sql|dbms|index|normal/.test(q)) {
    return [
      "Let's keep this crisp and practical so it connects straight to both your DBMS coursework and real backend apps:",
      "• **Normalization** removes duplicate facts so updates stay safe (aim for 3NF by default).\n• **Indexes (B-tree / HNSW)** trade a little write overhead for fast lookups — check with `EXPLAIN ANALYZE` before guessing.\n• **Where they meet:** Normalize core tables like `users` and `documents`, then add an embedding column with an HNSW index for semantic search.",
      "Try running `EXPLAIN ANALYZE` on one join query from your project tonight and spot whether it uses an Index Scan or Seq Scan.",
    ];
  }

  if (/plan|week|schedule|study/.test(q)) {
    return [
      `Here is a calm, realistic 3-session plan shaped around your **${goal}** goal and evening study rhythm:`,
      "• **Session 1 (75 min) — Applied AI:** Work through the Vector Embeddings & Semantic Search lab using 5 sample markdown notes.\n• **Session 2 (45 min) — Data Layer:** Review PostgreSQL indexing plans and test one query with `EXPLAIN ANALYZE`.\n• **Session 3 (60 min) — Proof & Career:** Draft a 1-page architecture sketch and 10 evaluation questions for your capstone README.",
      "If any evening runs busy, shrink Session 2 to a 20-minute review so you keep your momentum steady without burning out.",
    ];
  }

  return [
    isSpecific
      ? `Here is a focused take from the **${
          selectedAgents[0] === "learning"
            ? "Learning Agent"
            : selectedAgents[0] === "career"
            ? "Career Agent"
            : "Skill Analysis Agent"
        }**:`
      : `I pulled together your relevant agents to answer this around your **${goal}** pathway:`,
    "• **Break it into one concrete slice:** Pick the smallest working version you can finish inside one 60–90 minute study block.\n• **Tie it to your existing strengths:** Reuse your React and SQL comfort rather than switching stacks mid-week.\n• **Write one reflection line:** Save the key takeaway or trade-off into your Student Memory so future plans stay accurate.",
    "Want me to turn this into a quick step-by-step checklist, recommend a tutorial to save to My Library, or run a readiness check?",
  ];
}

function buildCombinedSummary(selectedAgents, profile) {
  const count = selectedAgents.length;
  return `Synthesized ${count} parallel ${count === 1 ? "agent output" : "agent outputs"} with Student Memory context tailored to ${profile?.careerGoal || "Full-Stack AI Engineer"}.`;
}
