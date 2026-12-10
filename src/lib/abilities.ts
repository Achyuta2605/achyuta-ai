// PLACEHOLDER abilities, drawn from Achyuta's projects and blog topics.
// Replace with the real list when Achyuta sends it. Keep to 6 (3 per side).
export type Ability = { title: string; detail: string; proof?: { label: string; href: string } };

export const abilities: Ability[] = [
  { title: "Agent systems", detail: "Tool use, MCP servers and multi-agent flows with the Claude Agent SDK and LangGraph.", proof: { label: "Proof: agent articles", href: "/blog/topic/agents" } },
  { title: "Evals & reliability", detail: "Record/replay regression tests, pass^k and calibrated LLM judges.", proof: { label: "Proof: TraceWarp", href: "/projects/tracewarp" } },
  { title: "Retrieval & RAG", detail: "Vector search and filtered indexes, measured on real queries.", proof: { label: "Proof: filtered vector search", href: "/blog/filtered-vector-search" } },
  { title: "AI security", detail: "Prompt injection defense, tool pinning and policy gateways.", proof: { label: "Proof: AgentOverwatch", href: "/projects/agentoverwatch" } },
  { title: "LLM cost & serving", detail: "Prompt caching, model routing and token budgets.", proof: { label: "Proof: prompt caching deep dive", href: "/blog/prompt-caching-for-agents" } },
  { title: "Healthcare AI", detail: "PHI-safe pipelines for healthcare and life sciences teams.", proof: { label: "Proof: de-identifying clinical notes", href: "/blog/deidentifying-clinical-notes-for-llms" } },
];
