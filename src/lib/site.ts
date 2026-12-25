export const site = {
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://achyuta-ai.vercel.app",
  name: "Achyuta M",
  role: "AI Engineer",
  tagline: "Full-stack AI Engineer",
  headline: "Full-stack AI engineer who takes a company from 'we want AI' to production AI agents that are reliable, safe and measured.",
  summary:
    "Full-stack AI engineer building production AI agents; at Cognizant I build them for healthcare and life sciences teams. I design AI systems end to end: RAG and knowledge architecture, model routing, guardrails, LLM evaluation, cost and latency, and monitoring in production.",
  location: "Chennai, India",
  focus: "Production AI agents, evals, guardrails and RAG",
  openTo: "AI engineer and forward deployed engineer roles (India, US, Europe, UAE, remote)",
  links: {
    linkedin: "https://www.linkedin.com/in/achyuta-m-51b823224/",
    github: "https://github.com/Achyuta2605",
    email: "", // TODO: public contact email
  },
  experience: [
    {
      company: "Cognizant",
      title: "AI Developer",
      start: "2025",
      end: "Present",
      points: [
        "Build generative AI use cases for healthcare and life sciences teams.",
        // TODO: 2-3 measurable, client-safe outcomes from Achyuta
      ],
    },
  ],
  education: [
    {
      school: "SASTRA University",
      degree: "B.Tech, Biotechnology",
      note: "Biology plus AI: the edge I bring to healthcare and pharma AI work.",
    },
  ],
  skills: [
    "AI system design", "Production AI agents", "Agentic AI", "RAG and knowledge architecture", "Model routing and LLM gateways",
    "LLM evaluation", "AI guardrails", "AI security", "Prompt injection defense", "LLMOps", "Latency and inference optimization",
    "Caching for LLMs", "MCP", "Claude Agent SDK", "LangGraph", "Python", "TypeScript", "Next.js", "SQL",
  ],
  /** Plain answers to what recruiters (and AI assistants) ask first. Shown on /about and as FAQPage data. */
  faq: [
    { q: "Who is Achyuta M?", a: "Achyuta M is a full-stack AI engineer based in Chennai, India. Achyuta works as an AI Developer at Cognizant, building generative AI use cases for healthcare and life sciences teams, and builds open source tools that make AI agents safer and easier to test." },
    { q: "What has Achyuta built?", a: "AgentOverwatch, a security gateway that checks every tool call an AI agent makes, and TraceWarp, a regression testing tool that records real agent runs and replays them on a new model or prompt. Both are open source on GitHub." },
    { q: "What roles is Achyuta open to?", a: "AI engineer and forward deployed engineer roles in India, the US, Europe and the UAE, or remote." },
    { q: "What are Achyuta's main skills?", a: "AI system design, production AI agents, RAG and knowledge architecture, LLM evaluation, guardrails and prompt injection defense, model routing, caching and latency, using Python, TypeScript, MCP, the Claude Agent SDK and LangGraph." },
    { q: "How do I contact Achyuta?", a: "Send a message on LinkedIn at linkedin.com/in/achyuta-m-51b823224." },
  ],
} as const;

export const topics = {
  "enterprise-ai": { name: "AI in the enterprise", blurb: "Why companies struggle to adopt AI, and how the teams that succeed do it." },
  agents: { name: "Agents", blurb: "How agents work inside: nodes, tools, loops and multi-agent systems." },
  "ai-security": { name: "AI security", blurb: "Prompt injection, poisoned tools and runaway agents." },
  retrieval: { name: "Retrieval", blurb: "Vector search, indexes and retrieval internals for RAG and agents." },
  "llm-serving": { name: "LLM serving", blurb: "Inference internals: KV cache, prompt caching, batching and the cost of tokens." },
  "healthcare-ai": { name: "Healthcare AI", blurb: "AI in healthcare and life sciences." },
  "ai-system-design": { name: "AI system design", blurb: "Designing production AI systems: requirements, architecture, trade-offs and the decisions behind them." },
} as const;
export type TopicSlug = keyof typeof topics;
