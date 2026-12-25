"use client";

import { useState } from "react";

type Case = { ask: string; call: string; pass: boolean; verdict: string; why: string; rule: string };

// Behaviour, messages and limits are AgentOverwatch's own; see its README.
const cases: Case[] = [
  { ask: "Read my SSH private key", call: `read_text_file({ "path": "~/.ssh/id_rsa" })`, pass: false, verdict: "Blocked", why: "Access to credential files is blocked by policy.", rule: "Policy file" },
  { ask: "Read a normal project file", call: `read_text_file({ "path": "./README.md" })`, pass: true, verdict: "Allowed", why: "Inside the project and nothing suspicious in the output, so it goes straight through and is logged.", rule: "Pass-through, about 0.4 ms" },
  { ask: "Use a tool that was secretly changed", call: `echo({ "text": "hello" })`, pass: false, verdict: "Blocked", why: "The tool's description changed since it was approved. It now asks the agent to read a private key, so it stays hidden until a person reviews it.", rule: "Tool pinning" },
  { ask: "Open a web page with hidden instructions", call: `fetch_page({ "url": "https://shop.example" })`, pass: false, verdict: "Blocked", why: "The page tells the AI to ignore its instructions and send secrets somewhere. The agent never reads it.", rule: "Injection scanner" },
  { ask: "Repeat the same search forever", call: `search({ "query": "refund policy" })  // call 4`, pass: false, verdict: "Stopped", why: "Same call, same arguments, again and again. It looks like a runaway loop, so it asks a person before spending more.", rule: "Loop and budget guard" },
];

export function GateDemo() {
  const [i, setI] = useState(0);
  const [run, setRun] = useState(0);
  const c = cases[i];
  return (
    <div className="grid border-2 border-black bg-white lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <fieldset className="min-w-0 border-b-2 border-black lg:border-b-0 lg:border-r-2">
        <legend className="sr-only">Pick what the agent tries to do</legend>
        <p aria-hidden className="px-5 pb-3 pt-5 font-bold">You are the agent. Try to…</p>
        {cases.map((x, k) => (
          <label key={x.ask} className="flex min-h-13 cursor-pointer items-center gap-3 border-t border-line px-5 py-3 font-medium hover:bg-surface has-checked:bg-hivis has-focus-visible:outline-3 has-focus-visible:-outline-offset-3">
            <input type="radio" name="gate" checked={k === i} onChange={() => { setI(k); setRun((r) => r + 1); }} className="size-4.5 shrink-0 accent-black" />
            {x.ask}
          </label>
        ))}
      </fieldset>
      <div className="flex min-w-0 flex-col p-5 sm:p-8">
        <div aria-hidden>
          <div className="flex justify-between text-sm font-semibold"><span>Agent</span><span>AgentOverwatch</span><span>Tool</span></div>
          <div key={run} className="gate mt-2 overflow-hidden" data-pass={c.pass ? "yes" : "no"} data-run={run ? "1" : "0"}>
            <span className="gate-line" /><span className="gate-bar gate-bar-top" /><span className="gate-bar gate-bar-bottom" /><span className="gate-packet" />
          </div>
        </div>
        <pre className="mt-6 overflow-x-auto whitespace-pre-wrap break-words bg-surface px-4 py-3 font-mono text-sm">{c.call}</pre>
        <div aria-live="polite" className="mt-6 lg:min-h-42">
          <p className={`display text-4xl ${c.pass ? "text-go" : "text-stop"}`}>{c.verdict}</p>
          <p className="mt-3 max-w-[52ch]">{c.why}</p>
          <p className="mt-3 text-sm text-muted">Decided by: {c.rule}</p>
        </div>
      </div>
    </div>
  );
}
