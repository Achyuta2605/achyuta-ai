"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Ability } from "@/lib/abilities";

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

/* Where each connector line lands on the figure, as fractions of the avatar box. */
const ANCHORS: Array<[number, number]> = [
  [0.45, 0.12], [0.38, 0.32], [0.3, 0.55], [0.44, 0.8], // left: head, shoulder, hand, knee
  [0.56, 0.16], [0.6, 0.4], [0.7, 0.55], [0.56, 0.8], // right: head, chest, hand, knee
];

export function Abilities({ items }: { items: Ability[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  const fig = useRef<HTMLDivElement>(null);
  const boxes = useRef<Array<HTMLDivElement | null>>([]);
  const [paths, setPaths] = useState<Array<{ d: string; ax: number; ay: number }>>([]);
  const [shown, setShown] = useState(false);
  const half = Math.ceil(items.length / 2);
  const left = items.slice(0, half), right = items.slice(half);

  useLayoutEffect(() => {
    const measure = () => {
      const W = wrap.current, F = fig.current;
      if (!W || !F) return;
      const wr = W.getBoundingClientRect(), fr = F.getBoundingClientRect();
      if (window.innerWidth < 900) { setPaths([]); return; }
      const next = boxes.current.map((b, k) => {
        if (!b) return null;
        const br = b.getBoundingClientRect();
        const isLeft = k < half;
        const bx = (isLeft ? br.right : br.left) - wr.left;
        const by = br.top + br.height / 2 - wr.top;
        const [fx, fy] = ANCHORS[k];
        const ax = fr.left - wr.left + fx * fr.width, ay = fr.top - wr.top + fy * fr.height;
        const mx = bx + (ax - bx) * 0.45;
        return { d: `M${bx} ${by}H${mx}L${ax} ${ay}`, ax, ay };
      }).filter(Boolean) as Array<{ d: string; ax: number; ay: number }>;
      setPaths(next);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (wrap.current) ro.observe(wrap.current);
    return () => ro.disconnect();
  }, [items.length, half]);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const box = (a: Ability, k: number) => (
    <div
      key={a.title}
      ref={(el) => { boxes.current[k] = el; }}
      className={`ability-box rounded-2xl border border-line bg-surface/80 p-4 backdrop-blur ${shown ? "is-shown" : ""}`}
      style={{ transitionDelay: `${300 + (k % half) * 140 + (k >= half ? 70 : 0)}ms` }}
    >
      <h3 className="font-display text-[1.4rem] leading-tight">{a.title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">{a.detail}</p>
      {a.proof && <Link href={a.proof.href} className="mt-3 inline-flex items-center gap-1.5 font-mono text-xs text-accent"><span className="draw">{a.proof.label}</span> →</Link>}
    </div>
  );

  return (
    <div ref={wrap} className="relative">
      <svg className="pointer-events-none absolute inset-0 hidden h-full w-full overflow-visible min-[900px]:block" aria-hidden>
        {paths.map((p, k) => (
          <g key={k} className={`ability-line ${shown ? "is-shown" : ""}`} style={{ transitionDelay: `${k * 120}ms` }}>
            <path d={p.d} pathLength={1} fill="none" stroke="var(--color-accent)" strokeOpacity="0.55" strokeWidth="1.2" />
            <circle cx={p.ax} cy={p.ay} r="4" fill="var(--color-bg)" stroke="var(--color-accent)" strokeWidth="1.5" />
            <circle cx={p.ax} cy={p.ay} r="4" className="ability-ping" fill="none" stroke="var(--color-accent)" />
          </g>
        ))}
      </svg>
      <div className="grid items-center gap-6 min-[900px]:grid-cols-[1fr_minmax(260px,340px)_1fr] min-[900px]:gap-10">
        <div className="order-2 grid gap-5 min-[900px]:order-1 min-[900px]:gap-6">{left.map((a, k) => box(a, k))}</div>
        <div ref={fig} className="order-1 mx-auto aspect-[3/5] w-full max-w-[300px] min-[900px]:order-2 min-[900px]:max-w-none"><Avatar /></div>
        <div className="order-3 grid gap-5 min-[900px]:gap-6">{right.map((a, k) => box(a, k + half))}</div>
      </div>
    </div>
  );
}
