"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Ability } from "@/lib/abilities";
import { Highlight } from "@/components/Highlight";

type Outcome = { title: string; detail: string };

type V3 = [number, number, number];

/* ---------- point-cloud human, built once ---------- */
function buildBody(): V3[] {
  const pts: V3[] = [];
  const sphere = (c: V3, r: V3, n: number) => {
    const g = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 2, rr = Math.sqrt(1 - y * y), t = g * i;
      pts.push([c[0] + Math.cos(t) * rr * r[0], c[1] + y * r[1], c[2] + Math.sin(t) * rr * r[2]]);
    }
  };
  const limb = (a: V3, b: V3, ra: number, rb: number, rings: number, per: number) => {
    const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const len = Math.hypot(...d); const n: V3 = [d[0] / len, d[1] / len, d[2] / len];
    // basis perpendicular to the limb
    const u0: V3 = Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    const u: V3 = [n[1] * u0[2] - n[2] * u0[1], n[2] * u0[0] - n[0] * u0[2], n[0] * u0[1] - n[1] * u0[0]];
    const ul = Math.hypot(...u); u[0] /= ul; u[1] /= ul; u[2] /= ul;
    const v: V3 = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
    for (let i = 0; i <= rings; i++) {
      const t = i / rings, r = ra + (rb - ra) * t;
      const off = (i % 2) * (Math.PI / per);
      for (let j = 0; j < per; j++) {
        const th = off + (j / per) * Math.PI * 2, c = Math.cos(th) * r, s = Math.sin(th) * r;
        pts.push([a[0] + d[0] * t + u[0] * c + v[0] * s, a[1] + d[1] * t + u[1] * c + v[1] * s, a[2] + d[2] * t + u[2] * c + v[2] * s]);
      }
    }
  };
  sphere([0, 1.6, 0], [0.105, 0.125, 0.11], 220); // head
  limb([0, 1.42, 0], [0, 1.5, 0], 0.045, 0.045, 3, 12); // neck
  // torso: rings with a chest-to-waist taper
  for (let i = 0; i <= 16; i++) {
    const t = i / 16, y = 0.92 + t * 0.5;
    const rx = 0.15 + 0.07 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.5) - (t > 0.88 ? (t - 0.88) * 0.9 : 0);
    const rz = 0.095 + 0.02 * t;
    for (let j = 0; j < 30; j++) {
      const th = (j / 30) * Math.PI * 2 + (i % 2) * 0.1;
      pts.push([Math.cos(th) * rx, y, Math.sin(th) * rz]);
    }
  }
  sphere([0, 0.9, 0], [0.16, 0.09, 0.1], 90); // pelvis
  for (const s of [-1, 1]) {
    sphere([s * 0.215, 1.37, 0], [0.055, 0.055, 0.055], 30); // shoulder
    limb([s * 0.235, 1.36, 0], [s * 0.34, 1.08, 0.02], 0.048, 0.04, 10, 12); // upper arm
    limb([s * 0.34, 1.08, 0.02], [s * 0.41, 0.84, 0.06], 0.04, 0.032, 10, 11); // forearm
    sphere([s * 0.42, 0.8, 0.07], [0.03, 0.045, 0.025], 26); // hand
    limb([s * 0.09, 0.86, 0], [s * 0.11, 0.47, 0.01], 0.072, 0.055, 14, 14); // thigh
    limb([s * 0.11, 0.47, 0.01], [s * 0.12, 0.07, -0.01], 0.052, 0.04, 14, 12); // shin
    limb([s * 0.12, 0.04, -0.02], [s * 0.13, 0.03, 0.12], 0.035, 0.03, 4, 10); // foot
  }
  return pts;
}

function Avatar() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const body = buildBody();
    const ring: V3[] = Array.from({ length: 90 }, (_, k) => {
      const t = (k / 90) * Math.PI * 2;
      return [Math.cos(t) * 0.55, 0.0, Math.sin(t) * 0.55];
    });
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = performance.now();
    let w = 0, h = 0, dpr = 1, raf = 0, running = false;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    };
    const draw = (now: number) => {
      const time = (now - t0) / 1000;
      const a = reduce ? -0.5 : time * 0.45;
      const ca = Math.cos(a), sa = Math.sin(a);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const scale = h / 1.95, cx = w / 2, base = h * 0.94, f = 3.2;
      const scan = reduce ? -1 : (time * 0.35) % 1.3 * 1.75 - 0.05; // scan line height in world units
      const project = (p: V3) => {
        const x = p[0] * ca + p[2] * sa, z = -p[0] * sa + p[2] * ca;
        const s = f / (f + z);
        return { x: cx + x * scale * s, y: base - p[1] * scale * s + z * 6, z, s };
      };
      // floor ring
      for (const p of ring) {
        const q = project(p);
        ctx.fillStyle = `rgba(124,156,255,${0.12 + (0.25 * (1 - q.z / 0.6)) / 2})`;
        ctx.fillRect(q.x - 0.8, q.y - 0.8, 1.6, 1.6);
      }
      const proj = body.map((p) => ({ ...project(p), wy: p[1] }));
      proj.sort((p, q) => q.z - p.z);
      for (const q of proj) {
        const depth = Math.max(0, Math.min(1, (0.25 - q.z) / 0.5)); // 1 = front
        const near = Math.max(0, 1 - Math.abs(q.wy - scan) / 0.06);
        const alpha = 0.18 + depth * 0.62 + near * 0.4;
        const r = (0.7 + depth * 0.75 + near * 0.6) * q.s;
        ctx.fillStyle = near > 0.05 ? `rgba(200,215,255,${Math.min(1, alpha)})` : `rgba(124,156,255,${alpha})`;
        ctx.beginPath(); ctx.arc(q.x, q.y, r, 0, Math.PI * 2); ctx.fill();
      }
    };
    const loop = (now: number) => { draw(now); if (running) raf = requestAnimationFrame(loop); };
    const start = () => { if (running || reduce) return; running = true; raf = requestAnimationFrame(loop); };
    const stop = () => { running = false; cancelAnimationFrame(raf); };

    resize(); draw(performance.now());
    const ro = new ResizeObserver(() => { resize(); draw(performance.now()); });
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()));
    io.observe(cv);
    return () => { stop(); ro.disconnect(); io.disconnect(); };
  }, []);
  return <canvas ref={ref} className="h-full w-full" aria-hidden />;
}

/*
 * Where each line starts on the figure, as fractions of the avatar box.
 * Ability i sits on the left when i is even, on the right when odd, row = i/2.
 */
const ANCHORS: Record<"left" | "right", Array<[number, number]>> = {
  left: [[0.45, 0.12], [0.38, 0.3], [0.3, 0.5], [0.45, 0.93]], // head, shoulder, hand, foot
  right: [[0.55, 0.12], [0.62, 0.3], [0.7, 0.5], [0.55, 0.93]],
};

type Line = { d: string; ax: number; ay: number };

export function Abilities({ items, outcome }: { items: Ability[]; outcome: Outcome }) {
  const section = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const fig = useRef<HTMLDivElement>(null);
  const boxes = useRef<Array<HTMLDivElement | null>>([]);
  const [desktop, setDesktop] = useState(false);
  const [count, setCount] = useState(0); // how many abilities are revealed
  const [lines, setLines] = useState<Array<Line | null>>([]);
  const n = items.length;
  const rows = Math.ceil(n / 2);
  const side = (i: number) => (i % 2 === 0 ? "left" : "right") as "left" | "right";
  const leftIdx = items.map((_, i) => i).filter((i) => i % 2 === 0);
  const rightIdx = items.map((_, i) => i).filter((i) => i % 2 === 1);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 900px)");
    const set = () => setDesktop(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);

  // Desktop: the stage pins while you scroll, and each step of scroll reveals the next ability.
  useEffect(() => {
    if (!desktop) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setCount(n + 1); return; }
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = section.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const total = el.offsetHeight - window.innerHeight;
        const p = Math.max(0, Math.min(1, -r.top / Math.max(1, total)));
        setCount(r.top > window.innerHeight * 0.35 ? 0 : Math.min(n + 1, Math.floor(p * (n + 1.6)) + 1));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, [desktop, n]);

  // Mobile: each ability appears as it scrolls into view.
  useEffect(() => {
    if (desktop) return;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setCount((c) => Math.max(c, Number((e.target as HTMLElement).dataset.index) + 1));
    }, { threshold: 0.5 });
    boxes.current.forEach((b) => b && io.observe(b));
    return () => io.disconnect();
  }, [desktop, n]);

  // Connector geometry: from a point on the body, out and across to the box.
  useLayoutEffect(() => {
    if (!desktop) { setLines([]); return; }
    const measure = () => {
      const S = stage.current, F = fig.current;
      if (!S || !F) return;
      const sr = S.getBoundingClientRect(), fr = F.getBoundingClientRect();
      setLines(items.map((_, i) => {
        const b = boxes.current[i];
        if (!b) return null;
        const br = b.getBoundingClientRect();
        const s = side(i);
        const [fx, fy] = ANCHORS[s][Math.floor(i / 2) % 4];
        const ax = fr.left - sr.left + fx * fr.width, ay = fr.top - sr.top + fy * fr.height;
        const bx = (s === "left" ? br.right : br.left) - sr.left, by = br.top + br.height / 2 - sr.top;
        const mx = ax + (bx - ax) * 0.5;
        return { d: `M${ax} ${ay}L${mx} ${by}H${bx}`, ax, ay };
      }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (stage.current) ro.observe(stage.current);
    return () => ro.disconnect();
  }, [desktop, items]);

  const box = (a: Ability, i: number) => (
    <div
      key={a.title}
      data-index={i}
      ref={(el) => { boxes.current[i] = el; }}
      className={`ability-box relative rounded-2xl border border-line bg-surface/90 px-4 py-3.5 ${i < count ? "is-shown" : ""}`}
    >
      <div className="flex items-baseline gap-3">
        <span className="font-display text-2xl leading-none text-accent tabular" aria-hidden>{i + 1}</span>
        <div>
          <p className="skill-chip">{a.skill}</p>
          <h3 className="mt-2 font-display text-[1.3rem] leading-tight">{a.title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-muted"><Highlight text={a.detail} className="font-medium text-fg" /></p>
          {a.proof && <Link href={a.proof.href} className="mt-1.5 inline-block text-xs text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent">Proof: {a.proof.label}</Link>}
        </div>
      </div>
    </div>
  );

  const outcomeCard = (
    <div data-index={n} ref={(el) => { boxes.current[n] = el; }} className={`ability-box rounded-2xl border border-accent/60 bg-accent/10 px-4 py-4 text-center ${count > n ? "is-shown" : ""}`}>
      <h3 className="font-display text-2xl leading-none">{outcome.title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-fg/85"><Highlight text={outcome.detail} /></p>
    </div>
  );

  if (!desktop) {
    return (
      <div className="pt-10">
        <div className="mx-auto aspect-[3/5] w-full max-w-[220px]"><Avatar /></div>
        <ol className="relative mt-6 grid gap-4 border-l border-accent/40 pl-5">
          {items.map((a, i) => <li key={a.title} className="relative before:absolute before:-left-5 before:top-7 before:h-px before:w-5 before:bg-accent/40">{box(a, i)}</li>)}
        </ol>
        <div className="mt-6">{outcomeCard}</div>
      </div>
    );
  }

  return (
    <div ref={section} style={{ height: `calc(100vh + ${(n + 1) * 32}vh)` }} className="relative mx-[calc(50%-min(50vw,660px))] px-6">
      <div className="sticky top-14 flex h-[calc(100vh-3.5rem)] items-center">
        <div ref={stage} className="relative w-full">
          <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden>
            {lines.map((l, i) => l && (
              <g key={i} className={`ability-line ${i < count ? "is-shown" : ""}`}>
                <circle cx={l.ax} cy={l.ay} r="4.5" fill="var(--color-accent)" />
                <circle cx={l.ax} cy={l.ay} r="4.5" className="ability-ping" fill="none" stroke="var(--color-accent)" />
                <path d={l.d} pathLength={1} fill="none" stroke="var(--color-accent)" strokeOpacity="0.6" strokeWidth="1.25" />
              </g>
            ))}
          </svg>
          <div className="grid grid-cols-[1fr_minmax(180px,230px)_1fr] items-center gap-8">
            <div className="grid gap-3" style={{ gridTemplateRows: `repeat(${rows}, auto)` }}>{leftIdx.map((i) => box(items[i], i))}</div>
            <div ref={fig} className="mx-auto aspect-[3/5] w-full max-h-[58vh] max-w-[calc(58vh*0.6)]"><Avatar /></div>
            <div className="grid gap-3" style={{ gridTemplateRows: `repeat(${rows}, auto)` }}>{rightIdx.map((i) => box(items[i], i))}</div>
          </div>
          <div className="mx-auto mt-6 max-w-xl">{outcomeCard}</div>
        </div>
      </div>
    </div>
  );
}
