"use client";

import { useEffect, useRef, useState } from "react";
import type { Player } from "@/motion/player";

export type Beat = { name: string; line: string };
/** Timing, picture and words of one scene. `holds` is the clearest moment of each beat, for a paused scene. */
export type Info = { alt: string; starts: number[]; total: number; still: number; shadow: string; focus: [number, number]; beats: Beat[]; holds?: number[] };
export type Loader = () => Promise<{ build: () => import("@/motion/kit").SceneDef }>;

/** True when a real graphics chip will draw the scene. Drawing 3D on the processor would freeze the page. */
function hasGraphics() {
  const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  if (!gl) return false;
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return !/swiftshader|llvmpipe|software|basic render/i.test(name);
}

/** Loads a scene when it comes near the screen, plays it while it is visible, and tracks the current beat. */
export function useMotion(m: Info, load: Loader) {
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
        const [{ createPlayer }, { build }] = await Promise.all([import("@/motion/player"), load()]);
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
  }, [m, load]);

  const toggle = () => { wants.current = !playing; setPlaying(!playing); if (playing) player.current?.pause(); else player.current?.play(); };

  const go = (i: number) => { if (!player.current) setBeat(i); player.current?.seek(playing ? m.starts[i] + 0.01 : (m.holds?.[i] ?? m.starts[i] + 2.4)); };
  /** Waits while someone is reading or using the controls, without changing what they chose. */
  const hold = (on: boolean) => { if (!wants.current || !seen.current) return; if (on) player.current?.pause(); else player.current?.play(); };

  return { wrap, canvas, layer, bars, ready, playing, still, beat, toggle, go, hold };
}

export const PlayIcon = ({ playing }: { playing: boolean }) => <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden><path d={playing ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 5l11 7-11 7z"} /></svg>;
