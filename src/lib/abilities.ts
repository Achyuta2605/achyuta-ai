// My Abilities = the 8 working modules of "Level 9 · AI System Design" from the
// AI Engineering Roadmap (ai-engineer-roadmap-2026.vercel.app/level/9), as Achyuta asked.
// Order: 4 left, 4 right. A proof link points to a project or article that shows the skill.
export type Ability = { title: string; detail: string; proof?: { label: string; href: string } };

export const abilities: Ability[] = [
  { title: "AI system design", detail: "Start from requirements, then pick prompting, RAG, agents or fine-tuning, trading quality against latency and cost." },
  { title: "Context & knowledge architecture", detail: "Ingestion to generation, hybrid retrieval, freshness, access control and provenance.", proof: { label: "Proof: filtered vector search", href: "/blog/filtered-vector-search" } },
  { title: "Model routing & gateways", detail: "One gateway between app and providers: route by task and risk, cascades, fallbacks, limits.", proof: { label: "Proof: AgentOverwatch", href: "/projects/agentoverwatch" } },
  { title: "Latency & inference optimization", detail: "Break latency down, stream, parallelize, use smaller models and leaner context.", proof: { label: "Proof: speculative decoding", href: "/blog/speculative-decoding-under-load" } },
  { title: "Caching architecture", detail: "Exact, prompt, retrieval and semantic caches, safe invalidation and real hit rates.", proof: { label: "Proof: prompt caching for agents", href: "/blog/prompt-caching-for-agents" } },
  { title: "Reliability & guardrails", detail: "Timeouts, retries, circuit breakers, guardrails, human approval for risky actions, graceful degradation.", proof: { label: "Proof: AgentOverwatch", href: "/projects/agentoverwatch" } },
  { title: "AI pipeline orchestration", detail: "Deterministic where possible, model-driven where needed; sync, async and long-running agents.", proof: { label: "Proof: agent articles", href: "/blog/topic/agents" } },
  { title: "Monitoring & continuous improvement", detail: "Watch quality, latency and cost; turn failures into eval cases; deploy, observe, improve.", proof: { label: "Proof: TraceWarp", href: "/projects/tracewarp" } },
];
