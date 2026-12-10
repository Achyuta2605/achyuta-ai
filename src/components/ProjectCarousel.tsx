"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ProjectGraphic } from "@/components/ProjectGraphics";

export type Slide = { slug: string; name: string; tagline: string; status: string; stack: string[]; href?: string };

const AUTOPLAY_MS = 9000;

export function ProjectCarousel({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const n = slides.length;
  const go = useCallback((k: number) => setI(((k % n) + n) % n), [n]);

  // Only animate while the carousel is on screen.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (paused || !visible || n < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => go(i + 1), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [i, paused, visible, n, go]);

  return (
    <div
      ref={root}
      className="relative"
      role="region"
      aria-roledescription="carousel"
      aria-label="Projects"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(i + 1);
        if (e.key === "ArrowLeft") go(i - 1);
      }}
    >
      <div
        className="overflow-hidden [--slide:88%] md:[--slide:92%]"
        onClickCapture={(e) => { if (swiped.current) { e.preventDefault(); swiped.current = false; } }}
        onPointerDown={(e) => { swiped.current = false; drag.current = { x: e.clientX, y: e.clientY }; }}
        onPointerUp={(e) => {
          const d = drag.current; drag.current = null;
          if (!d) return;
          const dx = e.clientX - d.x;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - d.y)) { swiped.current = true; go(dx < 0 ? i + 1 : i - 1); }
        }}
      >
        <div className="flex gap-4 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]" style={{ transform: `translateX(calc(-${i} * (var(--slide) + 1rem)))` }}>
          {slides.map((s, k) => {
            const active = k === i;
            const body = (
              <>
                <div className={`relative aspect-[56/38] w-full md:w-[58%] ${active && visible ? "" : "mg-paused"}`}>
                  {/* key restarts the loop each time a slide comes into view */}
                  <ProjectGraphic key={active ? `on-${i}` : "off"} slug={s.slug} />
                </div>
                <div className="flex flex-1 flex-col justify-center gap-4 p-6 sm:p-10">
                  <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted">Project #{k + 1} · {s.status}</p>
                  <h3 className="font-display text-4xl leading-none sm:text-5xl">{s.name}</h3>
                  <p className="max-w-md text-muted">{s.tagline}</p>
                  <p className="font-mono text-xs text-muted">{s.stack.slice(0, 4).join(" · ")}</p>
                  {s.href && <span className="mt-2 inline-flex items-center gap-2 text-sm text-fg"><span className="draw">See what I built</span> <span aria-hidden className="transition group-hover:translate-x-1">→</span></span>}
                </div>
              </>
            );
            return (
              <div key={s.slug} className={`w-[var(--slide)] shrink-0 overflow-hidden rounded-3xl border border-line bg-surface/60 transition-opacity duration-700 ${active ? "" : "opacity-40"}`} role="group" aria-roledescription="slide" aria-label={`${k + 1} of ${n}: ${s.name}`} aria-hidden={!active} inert={!active}>
                {s.href ? (
                  <Link href={s.href} draggable={false} className="group flex flex-col md:flex-row md:items-stretch">{body}</Link>
                ) : (
                  <div className="flex flex-col md:flex-row md:items-stretch">{body}</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {n > 1 && (
        <div className="mt-6 flex items-center justify-center gap-6">
          <button type="button" onClick={() => go(i - 1)} aria-label="Previous project" className="grid size-9 place-items-center rounded-full border border-line text-muted transition hover:border-accent hover:text-fg">←</button>
          <div className="flex items-center gap-3">
            {slides.map((s, k) => (
              <button
                key={s.slug}
                type="button"
                onClick={() => go(k)}
                aria-label={`Show project ${k + 1}: ${s.name}`}
                aria-current={k === i}
                className={`h-2.5 rounded-full transition-all duration-500 ${k === i ? "w-8 bg-accent" : "w-2.5 bg-line hover:bg-muted"}`}
              />
            ))}
          </div>
          <button type="button" onClick={() => go(i + 1)} aria-label="Next project" className="grid size-9 place-items-center rounded-full border border-line text-muted transition hover:border-accent hover:text-fg">→</button>
        </div>
      )}
    </div>
  );
}
