"use client";

import { useState } from "react";

// Numbers and tool paths come from the TraceWarp report for 30 recorded runs (public/images/tracewarp-report.png).
const runs = {
  sonnet: { label: "Sonnet, as recorded", path: ["search", "search", "list_files"], cost: "$0.286", costScale: 1, time: "138.4 s", timeScale: 1, answers: "The baseline: 30 real runs", split: -1 },
  haiku: { label: "Haiku, replayed", path: ["search", "search", "search", "read_file"], cost: "$0.015", costScale: 0.052, time: "78.7 s", timeScale: 0.569, answers: "0 of 30 answers changed", split: 2 },
} as const;
type Key = keyof typeof runs;

export function ReplayDemo() {
  const [k, setK] = useState<Key>("haiku");
  const r = runs[k];
  return (
    <div className="border-2 border-black bg-white">
      <fieldset className="min-w-0 grid grid-cols-2 border-b-2 border-black">
        <legend className="sr-only">Choose which model runs the agent</legend>
        {(Object.keys(runs) as Key[]).map((x) => (
          <label key={x} className="flex min-h-14 cursor-pointer items-center gap-2.5 px-4 py-3 font-semibold hover:bg-surface has-checked:bg-hivis has-focus-visible:outline-3 has-focus-visible:-outline-offset-3 sm:px-8 [&+&]:border-l-2 [&+&]:border-black">
            <input type="radio" name="replay" checked={x === k} onChange={() => setK(x)} className="size-4.5 shrink-0 accent-black" />{runs[x].label}
          </label>
        ))}
      </fieldset>
      <div className="grid gap-8 p-5 sm:p-8 lg:grid-cols-2 lg:gap-14" aria-live="polite">
        <div>
          <p className="font-bold">Tools it called, in order</p>
          <ol className="mt-3 lg:min-h-55">
            {r.path.map((t, i) => (
              <li key={`${k}${i}`} className={`flex items-baseline gap-4 border-b border-line py-2.5 ${i === r.split ? "bg-hivis -mx-3 px-3" : ""}`}>
                <span className="tabular w-3 text-sm text-muted">{i + 1}</span><code className="font-mono text-[0.95rem]">{t}</code>
                {i === r.split && <span className="ml-auto text-sm font-semibold">First change</span>}
              </li>
            ))}
          </ol>
        </div>
        <div className="grid content-start gap-6">
          {([["Cost", r.cost, r.costScale], ["Time", r.time, r.timeScale]] as const).map(([n, v, s]) => (
            <div key={n}>
              <p className="flex justify-between font-bold"><span>{n}</span><span className="tabular">{v}</span></p>
              <div className="mt-2 h-5 bg-surface"><div className="bar h-full bg-black" style={{ transform: `scaleX(${s})` }} /></div>
            </div>
          ))}
          <div><p className="font-bold">Answers</p><p className={`display mt-1 text-2xl sm:text-3xl ${k === "haiku" ? "text-go" : ""}`}>{r.answers}</p></div>
        </div>
      </div>
    </div>
  );
}
