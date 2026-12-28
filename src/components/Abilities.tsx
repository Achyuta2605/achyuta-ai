"use client";

import Link from "next/link";
import { Highlight } from "@/components/Highlight";
import { PlayIcon, useMotion, type Info } from "@/components/useMotion";
import type { Ability } from "@/lib/abilities";

const load = () => import("@/motion/abilities");
// Same lengths as the beats in src/motion/abilities.ts: eight steps, then the result.
const lengths = [5.6, 5, 5.8, 5.6, 6.4, 6, 5.4, 5.8, 6.6];
const starts = lengths.map((_, i) => lengths.slice(0, i).reduce((a, b) => a + b, 0));
const holds = [3.4, 4.2, 4.9, 4.6, 5.6, 4.7, 4.4, 5.1, 4].map((s, i) => starts[i] + s);
const film: Info = {
  alt: "One AI system is built in eight steps: finding the slowest step, choosing the simplest approach, connecting company knowledge, testing, guardrails, cost, launch and weekly improvement. In the last scene the team uses it and the success metric is met.",
  starts, holds, total: lengths.reduce((a, b) => a + b, 0), still: holds[0], shadow: "#2c5a63", focus: [0, 0], beats: [],
};

const Arrow = ({ back = false }: { back?: boolean }) => <svg viewBox="0 0 24 24" className={`size-6 ${back ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M9 5l7 7-7 7" /></svg>;

/** The steps as one film. The full wording stays in the page, one tap away. */
export function Abilities({ items, outcome }: { items: Ability[]; outcome: { title: string; detail: string } }) {
  const { wrap, canvas, layer, bars, ready, playing, still, beat, toggle, go, hold } = useMotion(film, load);
  const steps = [...items.map((a) => ({ title: a.title, skill: a.skill, proof: a.proof })), { title: outcome.title, skill: undefined, proof: undefined }];
  const picture = still ? beat : 0;
  return (
    <div data-slug="abilities" className="motion motion-film -mt-6 lg:-mt-10">
      <div ref={wrap} role="img" aria-label={film.alt} className="motion-stage">
        <picture className={`motion-poster ${ready ? "opacity-0" : ""}`}>
          <source media="(min-width: 1024px)" srcSet={`/motion/abilities-${picture + 1}-wide.webp`} />
          <img src={`/motion/abilities-${picture + 1}-narrow.webp`} alt="" loading="lazy" decoding="async" />
        </picture>
        <canvas ref={canvas} aria-hidden className={ready ? "" : "opacity-0"} />
        <div ref={layer} aria-hidden className="motion-labels" />
      </div>

      <div className="wrap mt-3">
        <div className="flex items-stretch gap-1 sm:gap-3">
          <button type="button" hidden={still} onClick={toggle} aria-label={playing ? "Pause animation" : "Play animation"} className="motion-btn"><PlayIcon playing={playing} /></button>
          <ol className="grid flex-1 grid-cols-9 gap-1 sm:gap-3">
            {steps.map((s, i) => (
              <li key={s.title}>
                <button type="button" onClick={() => go(i)} aria-current={i === beat ? "step" : undefined} aria-label={i < items.length ? `Step ${i + 1}: ${s.title}` : s.title} className="motion-beat">
                  <span className="motion-track"><span ref={(e) => { bars.current[i] = e; }} /></span>
                </button>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-1 flex items-start justify-between gap-4" onPointerEnter={(e) => { if (e.pointerType === "mouse") hold(true); }} onPointerLeave={(e) => { if (e.pointerType === "mouse") hold(false); }}>
          {/* All captions share one cell, so the page never jumps when the step changes. */}
          <div className="grid flex-1">
            {steps.map((s, i) => (
              <div key={s.title} className={`col-start-1 row-start-1 ${i === beat ? "" : "invisible"}`}>
                <p className="display text-[clamp(1.625rem,1.1rem+2.4vw,3rem)]">{i < items.length && <span className="tabular mr-[0.35em]">{i + 1}</span>}{s.title}</p>
                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1">
                  {s.skill && <p className="chip">{s.skill}</p>}
                  {s.proof && <Link href={s.proof.href} className="link inline-block py-2.5">Proof: {s.proof.label}</Link>}
                </div>
              </div>
            ))}
          </div>
          <div className="flex shrink-0 gap-1.5">
            <button type="button" onClick={() => go((beat + steps.length - 1) % steps.length)} aria-label="Previous step" className="step-btn max-sm:hidden"><Arrow back /></button>
            <button type="button" onClick={() => go((beat + 1) % steps.length)} aria-label="Next step" className="step-btn"><Arrow /></button>
          </div>
        </div>

        <details className="details group mt-6">
          <summary className="btn btn-line"><span className="group-open:hidden">Read the details</span><span className="hidden group-open:inline">Hide the details</span></summary>
          <ol className="mt-8 grid gap-x-14 lg:grid-cols-2">
            {items.map((a, i) => (
              <li key={a.title} className="grid grid-cols-[2.5rem_1fr] border-t border-ink/20 py-6">
                <span aria-hidden className="display tabular text-2xl">{i + 1}</span>
                <div>
                  <h3 className="h3">{a.title}</h3>
                  <p className="chip mt-2.5">{a.skill}</p>
                  <p className="mt-2.5 max-w-[60ch]"><Highlight text={a.detail} className="font-semibold text-ink" /></p>
                  {a.proof && <Link href={a.proof.href} className="link mt-1 inline-block py-1.5">Proof: {a.proof.label}</Link>}
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-4 rounded-[1.75rem] bg-warm p-6 sm:p-9">
            <h3 className="display text-3xl">{outcome.title}</h3>
            <p className="lead mt-3 max-w-[56ch]"><Highlight text={outcome.detail} className="font-semibold" /></p>
          </div>
        </details>
      </div>
    </div>
  );
}
