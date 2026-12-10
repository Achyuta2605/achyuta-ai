// My Abilities, written as the steps a forward deployed engineer takes on a client
// engagement, from first meeting to measured value. Each step carries the Level 9
// "AI System Design" skill it uses (recruiter search terms) and, where it exists, proof.
// Sources for the engagement flow: OpenAI FDE role (discovery, scoping, system design,
// build, production rollout; eval-driven pilots) and Palantir's embedded-engineer model.
export type Ability = { title: string; detail: string; skill: string; proof?: { label: string; href: string } };

export const abilities: Ability[] = [
  { title: "I sit with the people doing the work", skill: "Requirements & constraints", detail: "Map the **workflow**, the **data** and the decision that costs the most, then agree on **success metrics** in numbers." },
  { title: "I ship the simplest thing that works", skill: "AI system design", detail: "**Prompting, RAG, an agent or fine-tuning**, chosen on quality, latency and cost. A **working baseline in days**, before anything clever." },
  { title: "I connect it to the company's knowledge", skill: "Context & knowledge architecture", detail: "**Hybrid retrieval** over their documents and systems, with **access control** and **citations**, so every answer traces to a source.", proof: { label: "Filtered vector search", href: "/blog/filtered-vector-search" } },
  { title: "I write the evals before the features", skill: "LLM evaluation", detail: "Their experts' judgement becomes an **eval set**. The pilot passes or fails on it, **not on a good demo**.", proof: { label: "TraceWarp", href: "/projects/tracewarp" } },
  { title: "I make it safe to act", skill: "Guardrails & reliability", detail: "**Guardrails** at every boundary, **human approval** for risky actions, and **fallbacks** so a failing model degrades instead of breaking.", proof: { label: "AgentOverwatch", href: "/projects/agentoverwatch" } },
  { title: "I make it fast and affordable", skill: "Model routing, latency & caching", detail: "**Model routing** to the smallest model that passes the evals, **caching**, **streaming**, and a **cost budget** for every task.", proof: { label: "Prompt caching for agents", href: "/blog/prompt-caching-for-agents" } },
  { title: "I put it in front of real users", skill: "AI pipeline orchestration", detail: "Deterministic where it can be, **agentic** where it must be, rolled out to **production** behind monitoring on quality, latency and cost." },
  { title: "I make it better every week", skill: "Monitoring & continuous improvement", detail: "Every failure becomes a **new eval case**, and **versioned prompts and models** make any regression traceable." },
];

/** The value the steps lead to; shown after the last step. */
export const outcome = {
  title: "The result",
  detail: "An AI system the client's team **uses every day in production**, measured against the **success metric we agreed on day one**.",
};
