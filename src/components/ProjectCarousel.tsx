"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ProjectGraphic } from "@/components/ProjectGraphics";
import { Highlight } from "@/components/Highlight";

export type Slide = { slug: string; name: string; summary: string; tags: string[]; href?: string };

/**
 * Native scroll-snap carousel: finger swipe, trackpad and momentum come from the
 * browser, so it works the same on every phone. Dots and arrows scroll to a slide.
 */
export function ProjectCarousel({ slides }: { slides: Slide[] }) {
  const track = useRef<HTMLDivElement>(null);
  const items = useRef<Array<HTMLElement | null>>([]);
  const [active, setActive] = useState(0);
  const [onScreen, setOnScreen] = useState(true);
  const n = slides.length;

  // Active slide = the one whose centre is nearest the track's centre.
  useEffect(() => {
    const root = track.current;
    if (!root) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const mid = root.scrollLeft + root.clientWidth / 2;
        let best = 0, dist = Infinity;
        items.current.forEach((el, k) => {
          if (!el) return;
          const d = Math.abs(el.offsetLeft + el.clientWidth / 2 - mid);
          if (d < dist) { dist = d; best = k; }
        });
        setActive(best);
      });
    };
    onScroll();
    root.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { cancelAnimationFrame(raf); root.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, [n]);

  // Pause the motion graphics when the carousel is off screen.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const go = (k: number) => {
    const root = track.current, el = items.current[Math.max(0, Math.min(n - 1, k))];
    if (!root || !el) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.scrollTo({ left: el.offsetLeft - (root.clientWidth - el.clientWidth) / 2, behavior: smooth ? "smooth" : "auto" });
  };

  return (
    <div role="region" aria-roledescription="carousel" aria-label="Projects" className="mx-[calc(50%-50vw)]">
      <div
        ref={track}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") { e.preventDefault(); go(active + 1); }
          if (e.key === "ArrowLeft") { e.preventDefault(); go(active - 1); }
        }}
        className="carousel-track no-scrollbar relative flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-2 focus-visible:outline-none sm:gap-6"
      >
        {slides.map((s, k) => {
          const isActive = k === active;
          const card = (
            <>
              <div className={`overflow-hidden rounded-[1.75rem] border bg-surface transition-colors duration-500 ${isActive ? "border-line" : "border-line/50"} ${s.href ? "group-hover:border-accent/50" : ""}`}>
                <div className={`aspect-[56/33] w-full ${isActive && onScreen ? "" : "mg-paused"}`}>
                  {/* the key restarts the loop each time a slide becomes the active one */}
                  <ProjectGraphic key={isActive ? `on-${active}` : "off"} slug={s.slug} />
                </div>
              </div>
              <div className="px-1 pt-6">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-display text-4xl leading-none sm:text-5xl">{s.name}</h3>
                  {s.href && <span className="shrink-0 text-sm text-muted underline decoration-line underline-offset-4 transition-colors group-hover:text-fg group-hover:decoration-accent">View project</span>}
                </div>
                <p className="mt-4 max-w-[62ch] text-[1.0625rem] leading-relaxed text-muted"><Highlight text={s.summary} className="font-medium text-fg" /></p>
                {s.tags.length > 0 && (
                  <ul className="mt-5 flex flex-wrap gap-2" aria-label="Skills shown">
                    {s.tags.map((t) => <li key={t} className="skill-chip">{t}</li>)}
                  </ul>
                )}
              </div>
            </>
          );
          return (
            <article
              key={s.slug}
              ref={(el) => { items.current[k] = el; }}
              data-index={k}
              aria-roledescription="slide"
              aria-label={`${k + 1} of ${n}: ${s.name}`}
              className={`carousel-slide shrink-0 snap-center transition-opacity duration-500 ${isActive ? "opacity-100" : "opacity-40"}`}
            >
              {s.href ? <Link href={s.href} className="group block" draggable={false}>{card}</Link> : <div>{card}</div>}
            </article>
          );
        })}
      </div>

      {n > 1 && (
        <div className="mt-8 flex items-center justify-center gap-5">
          <button type="button" onClick={() => go(active - 1)} disabled={active === 0} aria-label="Previous project" className="hidden size-10 place-items-center rounded-full border border-line text-muted transition hover:border-accent hover:text-fg disabled:opacity-30 sm:grid">
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden><path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
          </button>
          <div className="flex items-center gap-1">
            {slides.map((s, k) => (
              <button key={s.slug} type="button" onClick={() => go(k)} aria-label={`Show ${s.name}`} aria-current={k === active} className="grid h-8 w-8 place-items-center">
                <span className={`block h-2 rounded-full transition-all duration-500 ${k === active ? "w-7 bg-accent" : "w-2 bg-line"}`} />
              </button>
            ))}
          </div>
          <button type="button" onClick={() => go(active + 1)} disabled={active === n - 1} aria-label="Next project" className="hidden size-10 place-items-center rounded-full border border-line text-muted transition hover:border-accent hover:text-fg disabled:opacity-30 sm:grid">
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden><path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
          </button>
        </div>
      )}
    </div>
  );
}
