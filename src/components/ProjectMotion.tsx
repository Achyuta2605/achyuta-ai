"use client";

import { useEffect, useRef, useState } from "react";
import type { Player } from "@/motion/player";

type Beat = { name: string; line: string };
type Info = { alt: string; starts: number[]; total: number; still: number; shadow: string; focus: [number, number]; beats: Beat[] };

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

const load: Record<string, () => Promise<{ build: () => import("@/motion/kit").SceneDef }>> = {
  agentoverwatch: () => import("@/motion/overwatch"),
  tracewarp: () => import("@/motion/tracewarp"),
  "next-build": () => import("@/motion/upcoming"),
};

/** True when a real graphics chip will draw the scene. Drawing 3D on the processor would freeze the page. */
function hasGraphics() {
  const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  if (!gl) return false;
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return !/swiftshader|llvmpipe|software|basic render/i.test(name);
}

/** A project running as a 3D motion graphic. The poster shows first, and stays if 3D is not available. */
export function ProjectMotion({ slug, className = "", priority = false }: { slug: string; className?: string; priority?: boolean }) {
  const m = motions[slug];
  const wrap = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), layer = useRef<HTMLDivElement>(null);
  const bars = useRef<Array<HTMLSpanElement | null>>([]);
  const player = useRef<Player | null>(null);
  const seen = useRef(false), wants = useRef(true);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [still, setStill] = useState(false);
  const [beat, setBeat] = useState(0);

  useEffect(() => {
    let off = false;
    const el = wrap.current!;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const asked = new URLSearchParams(location.search).get("still");
    if (calm || asked !== null) { wants.current = false; setPlaying(false); }
    const at = asked ? Number(asked) : calm ? m.still : 0;
    const start = async () => {
      try {
        if (asked === null && !hasGraphics()) throw new Error("no graphics hardware");
        const [{ createPlayer }, { build }] = await Promise.all([import("@/motion/player"), load[slug]()]);
        if (off || !canvas.current || !layer.current) return;
        let now = -1;
        player.current = createPlayer(canvas.current, layer.current, build(), {
          shadow: m.shadow, total: m.total, focusX: m.focus[0], focusY: m.focus[1], start: at, force: asked !== null,
          onTooSlow: () => { wants.current = false; setPlaying(false); player.current?.seek(m.still); },
          onTime: (t) => {
            let b = 0; while (b < m.starts.length - 1 && t >= m.starts[b + 1]) b++;
            const end = m.starts[b + 1] ?? m.total;
            const bar = bars.current[b]; if (bar) bar.style.transform = `scaleX(${(t - m.starts[b]) / (end - m.starts[b])})`;
            if (b !== now) { now = b; setBeat(b); bars.current.forEach((x, i) => { if (x && i !== b) x.style.transform = "scaleX(0)"; }); }
          },
        });
        setReady(true);
        if (seen.current && wants.current) player.current.play();
      } catch { if (!off) { setStill(true); setBeat(m.starts.filter((s) => s <= m.still).length - 1); } /* No graphics hardware: the picture stays. */ }
    };
    let begun = false;
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting && !begun) { begun = true; near.disconnect(); if (document.readyState === "complete") start(); else window.addEventListener("load", start, { once: true }); } }, { rootMargin: "600px" });
    const view = new IntersectionObserver(([e]) => { seen.current = e.isIntersecting; if (e.isIntersecting && wants.current) player.current?.play(); else player.current?.pause(); }, { threshold: 0.08 });
    near.observe(el); view.observe(el);
    return () => { off = true; near.disconnect(); view.disconnect(); window.removeEventListener("load", start); player.current?.dispose(); player.current = null; };
  }, [slug, m]);

  const toggle = () => { wants.current = !playing; setPlaying(!playing); if (playing) player.current?.pause(); else player.current?.play(); };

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
              <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden><path d={playing ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 5l11 7-11 7z"} /></svg>
            </button>
            <ol className="grid flex-1 grid-flow-col auto-cols-fr gap-1.5 sm:gap-3">
              {m.beats.map((b, i) => (
                <li key={b.name}>
                  <button type="button" onClick={() => { if (!player.current) setBeat(i); player.current?.seek(m.starts[i] + (playing ? 0.01 : 2.4)); }} aria-current={i === beat ? "step" : undefined} aria-label={`${b.name}. ${b.line}`} className="motion-beat">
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
