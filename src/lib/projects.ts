export type Project = {
  slug: string;
  name: string;
  tagline: string;
  /** Crisp recruiter-facing summary for the home page. */
  summary?: string;
  /** Search terms recruiters use (AI system design vocabulary). */
  tags?: string[];
  status: string;
  featured: boolean;
  stack: string[];
  problem: string;
  built: string[];
  results: string[];
  image?: string;
  imageAlt?: string;
  repo?: string;
};

const allProjects: Project[] = [
  {
    slug: "agentoverwatch",
    name: "AgentOverwatch",
    tagline: "A security gateway between AI agents and their tools.",
    summary:
      "A **production security gateway for AI agents**. It sits between agents and their MCP tools, enforces **guardrails** and **human approvals**, blocks **prompt injection**, secret reads and runaway loops, and logs every tool call, for **under 1 ms of overhead**.",
    tags: ["AI security", "Guardrails", "MCP gateway", "Observability"],
    status: "Open source",
    featured: true,
    stack: ["TypeScript", "Node 22", "MCP SDK", "Claude Haiku + Sonnet", "SQLite", "Hono", "React"],
    problem:
      "AI agents now call tools through MCP servers they did not write. A poisoned tool description or a web page with hidden instructions can make an agent read secrets or run up a huge bill, and nothing sits in between to stop it.",
    built: [
      "Pass-through gateway for stdio and remote MCP servers that logs every tool call to SQLite.",
      "Tool pinning: fingerprints each tool definition and blocks silent changes (rug pulls).",
      "YAML policy: allow and deny lists, path and regex argument rules, human approvals.",
      "Injection scanner in layers: fast rules first, then Claude Haiku, then Claude Sonnet for hard cases.",
      "Loop and budget guard: stops repeated identical calls, error streaks and runaway token spend.",
      "Local dashboard, plus a nightly red-team agent that keeps growing the attack test set.",
    ],
    results: [
      "About 0.4 ms median overhead per call in pass-through mode.",
      "In a live Claude Code test it hid a poisoned tool and blocked a read of ~/.ssh.",
      "Stopped a looping agent at call 4.",
    ],
    image: "/images/agentoverwatch-dashboard.png",
    imageAlt: "AgentOverwatch dashboard showing 13 tool calls, 3 blocked, 1 prompt injection caught and 1 loop stopped",
    repo: "https://github.com/Achyuta2605/AgentOverwatch",
  },
  {
    slug: "tracewarp",
    name: "TraceWarp",
    tagline: "Record real AI agent runs, then replay them to see what breaks before you change a model or prompt.",
    summary:
      "**Regression testing for production AI agents**. It records real agent runs, replays them on a new model or prompt, pinpoints the **exact step where behaviour changes**, and scores **quality and cost** before you ship. One switch **cut cost 95% with zero answers changed**.",
    tags: ["LLM evaluations", "Reliability", "Model routing", "Cost optimization"],
    status: "Open source",
    featured: true,
    stack: ["TypeScript", "Node 22", "Anthropic SDK", "MCP SDK", "Claude Agent SDK", "Vitest"],
    problem:
      "When a new model ships or a prompt needs a fix, teams can't tell if the agent will still work. Eval tools score single answers, but an agent is a path: which tools it picks, with which arguments, in which order. A cheaper model can give the right answer while quietly skipping the runbook.",
    built: [
      "Recorder that captures every model turn, tool call and tool result, through a local proxy or a wrapped fetch, with no code changes to the agent.",
      "Replay engine that re-runs each recording with one change (model, system prompt, tool description, settings) and answers tool calls from the recording, so nothing real is touched.",
      "Layered tool answering: exact match, then denied, then live read-only tools (MCP servers and Claude Code built-ins), then fuzzy match, and an honest 'unreplayable' when none fit.",
      "Diff that finds the first step where the replay went a different way, aligns tool paths, checks the final answer with a key-facts test or a calibrated Claude judge, and compares cost with prompt caching factored out.",
      "Noise mode that replays with no change, so you know how much difference to expect before you trust a diff.",
      "HTML report, CLI and a GitHub Action, plus replay for Claude Code and Claude Agent SDK runs.",
    ],
    results: [
      "Case study on 30 real runs: switching Sonnet to Haiku cut cost 95% with 0 of 30 answers changed (judge), while the tool path changed in 80% of runs.",
      "Measured a 12% false-alarm rate for the simple answer check on pure noise; the calibrated judge raised none.",
      "Found a real regression: an Agent SDK agent on Haiku used its MCP tool in 1 of 6 runs and 5 of 6 answers changed.",
    ],
    image: "/images/tracewarp-report.png",
    imageAlt: "TraceWarp report for 30 replayed runs: cost down 95 percent, time down 43 percent, no final answers changed",
    repo: "https://github.com/Achyuta2605/TraceWarp",
  },
  {
    slug: "amrdrugx",
    name: "AMRDrugX",
    tagline: "AI for antimicrobial resistance drug discovery.",
    status: "Open source",
    featured: true,
    stack: ["Python"],
    problem: "TODO: one-line problem statement from Achyuta.",
    built: ["TODO"],
    results: [],
    repo: "https://github.com/Achyuta2605/AMRDrugX",
  },
];

// Hide projects whose write-up is not ready yet.
export const projects = allProjects.filter((p) => !p.problem.startsWith("TODO"));
