// Looping motion graphics that explain what each project does.
// Pure SVG + CSS keyframes (see "Project motion graphics" in globals.css),
// so they cost no JS and stay sharp at any size.

const mono = { fontFamily: "var(--font-mono)" } as const;

/** AgentOverwatch: agent -> gateway -> tools. Two safe calls pass, a secret read is blocked. */
export function OverwatchGraphic() {
  const tools = [
    { y: 80, name: "GitHub" },
    { y: 160, name: "Files" },
    { y: 240, name: "Web" },
  ];
  return (
    <svg viewBox="0 0 560 330" className="mg h-full w-full" role="img" aria-label="An AI agent's tool calls pass through AgentOverwatch. Safe calls reach their tools; a call that tries to read an SSH key is blocked.">
      <defs>
        <pattern id="ow-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#1c1c22" strokeWidth="1" /></pattern>
      </defs>
      <rect width="560" height="330" fill="url(#ow-grid)" />

      {/* wires */}
      <path d="M140 160H250" className="mg-wire" />
      {tools.map((t) => <path key={t.name} d={`M310 160L430 ${t.y}`} className="mg-wire" />)}

      {/* agent */}
      <g>
        <rect x="20" y="128" width="120" height="64" rx="12" className="mg-node" />
        <circle cx="44" cy="160" r="6" className="mg-dot-accent" />
        <text x="58" y="165" className="mg-label">AI agent</text>
      </g>

      {/* gateway */}
      <g className="mg-gate">
        <rect x="250" y="40" width="60" height="240" rx="14" className="mg-gate-body" />
        <path d="M280 138l14 6v10c0 9-6 15-14 18-8-3-14-9-14-18v-10z" className="mg-shield" />
        <text x="280" y="30" textAnchor="middle" className="mg-sub">guardrail gateway</text>
      </g>

      {/* tools */}
      {tools.map((t) => (
        <g key={t.name}>
          <rect x="430" y={t.y - 22} width="110" height="44" rx="10" className="mg-node" />
          <text x="485" y={t.y + 5} textAnchor="middle" className="mg-sub">{t.name}</text>
        </g>
      ))}

      {/* packets: each travels agent -> gateway -> tool */}
      <g className="ow-p1"><circle r="6" className="mg-packet-ok" /></g>
      <g className="ow-p2"><circle r="6" className="mg-packet-ok" /></g>
      <g className="ow-p3"><circle r="6" className="mg-packet-bad" /><text x="8" y="-16" textAnchor="end" className="mg-chip-bad" style={mono}>~/.ssh</text></g>

      <g className="ow-blocked">
        <rect x="235" y="292" width="90" height="26" rx="13" className="mg-badge-bad" />
        <text x="280" y="309" textAnchor="middle" className="mg-badge-text">Blocked</text>
      </g>

    </svg>
  );
}

/** TraceWarp: a recorded run, replayed on a cheaper model; the path diverges at step 3, cost drops, answer holds. */
export function TraceWarpGraphic() {
  const n = 6;
  const xs = Array.from({ length: n }, (_, i) => 170 + i * 68);
  return (
    <svg viewBox="0 0 560 330" className="mg h-full w-full" role="img" aria-label="TraceWarp replays a recorded agent run on a cheaper model, finds the step where the path diverges, and shows cost down 95% with the same answer.">
      <defs>
        <pattern id="tw-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#1c1c22" strokeWidth="1" /></pattern>
      </defs>
      <rect width="560" height="330" fill="url(#tw-grid)" />

      <text x="40" y="74" className="mg-label">Recorded run</text>
      <text x="40" y="164" className="mg-label">Replay</text>

      <path d={`M${xs[0]} 70H${xs[n - 1]}`} className="mg-wire" />
      <path d={`M${xs[0]} 160H${xs[n - 1]}`} className="mg-wire" />

      {xs.map((x, i) => (
        <circle key={`r${i}`} cx={x} cy="70" r="9" className="mg-node tw-rec" />
      ))}

      {xs.map((x, i) => {
        const diverged = i === 2;
        return (
          <g key={`p${i}`}>
            {!diverged && <path d={`M${x} 82V148`} className={`mg-match tw-m${i}`} />}
            <circle cx={x} cy="160" r="9" className={`${diverged ? "mg-node-warn" : "mg-node"} tw-rep tw-r${i}`} />
          </g>
        );
      })}

      <g className="tw-flag">
        <path d={`M${xs[2]} 172V190`} className="mg-warn-line" />
        <rect x={xs[2] - 52} y="190" width="104" height="24" rx="12" className="mg-badge-warn" />
        <text x={xs[2]} y="206" textAnchor="middle" className="mg-badge-text">Changed here</text>
      </g>

      <text x="40" y="264" className="mg-label">Cost</text>
      <rect x="170" y="254" width="340" height="12" rx="6" className="mg-bar-bg" />
      <rect x="170" y="254" width="340" height="12" rx="6" className="mg-bar tw-cost" />
      <text x="200" y="265" className="mg-label tw-cost-label">−95%</text>

      <text x="40" y="304" className="mg-label">Answer</text>
      <text x="170" y="304" className="mg-ok-text tw-answer">Same ✓</text>
    </svg>
  );
}

/** Placeholder slide until Achyuta sends the real project list. */
export function UpcomingGraphic() {
  return (
    <svg viewBox="0 0 560 330" className="mg h-full w-full" role="img" aria-label="Next project, in progress">
      <rect x="40" y="30" width="480" height="270" rx="20" className="mg-dashed" />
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
