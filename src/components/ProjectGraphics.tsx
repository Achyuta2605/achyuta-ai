// Looping motion graphics that explain what each project does.
// Pure SVG + CSS keyframes (see "Project motion graphics" in globals.css),
// so they cost no JS and stay sharp at any size.

const mono = { fontFamily: "var(--font-mono)" } as const;

/** AgentOverwatch: agent -> gateway -> tools. Two safe calls pass, a secret read is blocked. */
export function OverwatchGraphic() {
  const tools = [
    { y: 80, name: "github" },
    { y: 160, name: "filesystem" },
    { y: 240, name: "web.fetch" },
  ];
  return (
    <svg viewBox="0 0 560 380" className="mg h-full w-full" role="img" aria-label="An AI agent's tool calls pass through AgentOverwatch. Safe calls reach their tools; a call that tries to read an SSH key is blocked.">
      <defs>
        <pattern id="ow-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#1c1c22" strokeWidth="1" /></pattern>
      </defs>
      <rect width="560" height="380" fill="url(#ow-grid)" />

      {/* wires */}
      <path d="M140 160H250" className="mg-wire" />
      {tools.map((t) => <path key={t.name} d={`M310 160L430 ${t.y}`} className="mg-wire" />)}

      {/* agent */}
      <g>
        <rect x="20" y="128" width="120" height="64" rx="12" className="mg-node" />
        <circle cx="44" cy="160" r="6" className="mg-dot-accent" />
        <text x="58" y="156" className="mg-label">agent</text>
        <text x="58" y="172" className="mg-sub" style={mono}>claude</text>
      </g>

      {/* gateway */}
      <g className="mg-gate">
        <rect x="250" y="40" width="60" height="240" rx="14" className="mg-gate-body" />
        <path d="M280 138l14 6v10c0 9-6 15-14 18-8-3-14-9-14-18v-10z" className="mg-shield" />
        <text x="280" y="30" textAnchor="middle" className="mg-label">AgentOverwatch</text>
      </g>

      {/* tools */}
      {tools.map((t) => (
        <g key={t.name}>
          <rect x="430" y={t.y - 22} width="110" height="44" rx="10" className="mg-node" />
          <text x="485" y={t.y + 5} textAnchor="middle" className="mg-sub" style={mono}>{t.name}</text>
        </g>
      ))}

      {/* packets: each travels agent -> gateway -> tool */}
      <g className="ow-p1"><circle r="6" className="mg-packet-ok" /><text y="-16" textAnchor="middle" className="mg-chip" style={mono}>search_code</text></g>
      <g className="ow-p2"><circle r="6" className="mg-packet-ok" /><text y="-16" textAnchor="middle" className="mg-chip" style={mono}>read_file README.md</text></g>
      <g className="ow-p3"><circle r="6" className="mg-packet-bad" /><text x="8" y="-16" textAnchor="end" className="mg-chip-bad" style={mono}>read_file ~/.ssh/id_rsa</text></g>

      <g className="ow-blocked">
        <rect x="205" y="290" width="150" height="26" rx="13" className="mg-badge-bad" />
        <text x="280" y="307" textAnchor="middle" className="mg-badge-text" style={mono}>BLOCKED · policy</text>
      </g>

      {/* audit log */}
      <g style={mono} className="mg-log">
        <text y="340" className="ow-l1"><tspan x="20">✓ allow</tspan><tspan x="84">github.search_code</tspan><tspan x="300">0.4 ms</tspan></text>
        <text y="356" className="ow-l2"><tspan x="20">✓ allow</tspan><tspan x="84">fs.read_file README.md</tspan><tspan x="300">0.4 ms</tspan></text>
        <text y="372" className="ow-l3 mg-log-bad"><tspan x="20">✗ deny</tspan><tspan x="84">fs.read_file ~/.ssh/id_rsa</tspan><tspan x="300">secret path</tspan></text>
      </g>
    </svg>
  );
}

/** TraceWarp: a recorded run, then a replay on a cheaper model that diverges at step 3. */
export function TraceWarpGraphic() {
  const steps = ["llm", "grep", "read", "llm", "edit", "answer"];
  const xs = steps.map((_, i) => 160 + i * 74);
  return (
    <svg viewBox="0 0 560 380" className="mg h-full w-full" role="img" aria-label="TraceWarp replays a recorded agent run on a cheaper model, finds the first step where the path diverges, and compares cost and answer.">
      <defs>
        <pattern id="tw-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#1c1c22" strokeWidth="1" /></pattern>
      </defs>
      <rect width="560" height="380" fill="url(#tw-grid)" />

      <text x="20" y="86" className="mg-label">recorded</text>
      <text x="20" y="102" className="mg-sub" style={mono}>sonnet</text>
      <text x="20" y="206" className="mg-label">replay</text>
      <text x="20" y="222" className="mg-sub" style={mono}>haiku</text>

      <path d={`M${xs[0]} 90H${xs[5]}`} className="mg-wire" />
      <path d={`M${xs[0]} 210H${xs[5]}`} className="mg-wire tw-track" />

      {steps.map((s, i) => (
        <g key={`r${i}`} className="tw-rec" style={{ animationDelay: `${i * 0.18}s` }}>
          <circle cx={xs[i]} cy="90" r="16" className="mg-node" />
          <text x={xs[i]} y="94" textAnchor="middle" className="mg-chip" style={mono}>{s}</text>
        </g>
      ))}

      {steps.map((s, i) => {
        const diverged = i === 2;
        const label = diverged ? "skip" : s;
        return (
          <g key={`p${i}`}>
            {!diverged && <path d={`M${xs[i]} 108V192`} className={`mg-match tw-m${i}`} />}
            <g className={`tw-rep tw-r${i}`}>
              <circle cx={xs[i]} cy="210" r="16" className={diverged ? "mg-node-warn" : "mg-node"} />
              <text x={xs[i]} y="214" textAnchor="middle" className={diverged ? "mg-chip-warn" : "mg-chip"} style={mono}>{label}</text>
            </g>
          </g>
        );
      })}

      <g className="tw-flag">
        <path d={`M${xs[2]} 230V250`} className="mg-warn-line" />
        <rect x={xs[2] - 92} y="250" width="184" height="24" rx="12" className="mg-badge-warn" />
        <text x={xs[2]} y="266" textAnchor="middle" className="mg-badge-text" style={mono}>first divergence · step 3</text>
      </g>

      {/* cost bars */}
      <g style={mono}>
        <text x="20" y="310" className="mg-sub">cost</text>
        <rect x="80" y="300" width="390" height="10" rx="5" className="mg-bar-bg" />
        <rect x="80" y="300" width="390" height="10" rx="5" className="mg-bar tw-cost" />
        <text x="482" y="310" className="mg-sub tw-cost-label">−95%</text>
        <text x="20" y="350" className="mg-sub">answer</text>
        <text x="80" y="350" className="mg-ok-text tw-answer">same ✓  ·  tool path changed</text>
      </g>
    </svg>
  );
}

/** Placeholder slide until Achyuta sends the real project list. */
export function UpcomingGraphic() {
  return (
    <svg viewBox="0 0 560 380" className="mg h-full w-full" role="img" aria-label="Next project, in progress">
      <rect x="40" y="40" width="480" height="300" rx="20" className="mg-dashed" />
      <circle cx="280" cy="175" r="40" className="mg-wire" />
      <circle cx="280" cy="175" r="40" className="mg-spin" />
      <text x="280" y="250" textAnchor="middle" className="mg-label">Next build</text>
      <text x="280" y="272" textAnchor="middle" className="mg-sub" style={mono}>in progress</text>
    </svg>
  );
}

export function ProjectGraphic({ slug }: { slug: string }) {
  if (slug === "agentoverwatch") return <OverwatchGraphic />;
  if (slug === "tracewarp") return <TraceWarpGraphic />;
  return <UpcomingGraphic />;
}
