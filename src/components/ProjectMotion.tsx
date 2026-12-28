"use client";

import { PlayIcon, useMotion, type Info, type Loader } from "@/components/useMotion";

export const motions: Record<string, Info> = {
  agentoverwatch: {
    alt: "An AI agent's tool calls pass through AgentOverwatch. Safe calls reach their tools; a call that tries to read an SSH key is blocked.",
    starts: [0, 4.6, 9.4, 15.6, 21.2], total: 27.2, still: 7.6, shadow: "#02161c", focus: [0.02, 0],
    beats: [
      { name: "Safe call", line: "A normal file read goes straight through and is logged." },
      { name: "Secret read", line: "The agent reaches for an SSH key. The gateway shuts." },
      { name: "Prompt injection", line: "A web page comes back with hidden instructions. The agent never sees it." },
      { name: "Human approval", line: "A risky action waits until a person says yes." },
      { name: "Runaway loop", line: "The same call, again and again. Stopped at call 4." },
    ],
  },
  tracewarp: {
    alt: "TraceWarp replays a recorded agent run on a cheaper model, finds the step where the path diverges, and shows cost down 95% with the same answer.",
    starts: [0, 5, 9.4, 13.4, 17.6], total: 21.4, still: 19.4, shadow: "#8a3d1c", focus: [0, 0],
    beats: [
      { name: "Record", line: "A real agent run, captured step by step." },
      { name: "Replay", line: "Same run, cheaper model. Tool answers come from the recording." },
      { name: "Find the change", line: "Step 3 goes a different way. That is the exact step." },
      { name: "Compare cost", line: "30 runs: $0.286 becomes $0.015." },
      { name: "Check the answer", line: "A different path, the same answer." },
    ],
  },
  "next-build": { alt: "Next project, in progress", starts: [0], total: 9, still: 6.6, shadow: "#000000", focus: [0, 0], beats: [] },
};

const load: Record<string, Loader> = {
  agentoverwatch: () => import("@/motion/overwatch"),
  tracewarp: () => import("@/motion/tracewarp"),
  "next-build": () => import("@/motion/upcoming"),
};

/** A project running as a 3D motion graphic. The poster shows first, and stays if 3D is not available. */
export function ProjectMotion({ slug, className = "", priority = false }: { slug: string; className?: string; priority?: boolean }) {
  const m = motions[slug];
  const { wrap, canvas, layer, bars, ready, playing, still, beat, toggle, go } = useMotion(m, load[slug]);

  return (
    <div data-slug={slug} className={`motion ${className}`}>
      <div ref={wrap} role="img" aria-label={m.alt} className="motion-stage">
        <picture className={`motion-poster ${ready ? "opacity-0" : ""}`}>
          <source media="(min-width: 1024px)" srcSet={`/motion/${slug}-wide.webp`} />
          <img src={`/motion/${slug}-narrow.webp`} alt="" loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} decoding="async" />
        </picture>
        <canvas ref={canvas} aria-hidden className={ready ? "" : "opacity-0"} />
        <div ref={layer} aria-hidden className="motion-labels" />
      </div>
      {m.beats.length > 0 && (
        <div className="wrap mt-2">
          <div className="flex items-stretch gap-1 sm:gap-3">
            <button type="button" hidden={still} onClick={toggle} aria-label={playing ? "Pause animation" : "Play animation"} className="motion-btn">
              <PlayIcon playing={playing} />
            </button>
            <ol className="grid flex-1 grid-flow-col auto-cols-fr gap-1.5 sm:gap-3">
              {m.beats.map((b, i) => (
                <li key={b.name}>
                  <button type="button" onClick={() => go(i)} aria-current={i === beat ? "step" : undefined} aria-label={`${b.name}. ${b.line}`} className="motion-beat">
                    <span className="motion-track"><span ref={(e) => { bars.current[i] = e; }} /></span>
                    <span className="hidden sm:block">{b.name}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
          <p className="mt-1 min-h-[2.75em] text-lg leading-snug sm:min-h-0 sm:pl-[3.125rem]"><strong className="sm:hidden">{m.beats[beat].name}. </strong>{m.beats[beat].line}</p>
        </div>
      )}
    </div>
  );
}
