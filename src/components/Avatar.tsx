"use client";

import { useEffect, useRef } from "react";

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

export function Avatar({ step, steps }: { step: number; steps: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const goal = useRef(1.6);
  useEffect(() => { goal.current = 1.62 - (step / Math.max(1, steps - 1)) * 1.5; }, [step, steps]);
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
    let level = goal.current;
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
      level += (goal.current - level) * 0.07;
      const scan = reduce ? goal.current : level;
      const project = (p: V3) => {
        const x = p[0] * ca + p[2] * sa, z = -p[0] * sa + p[2] * ca;
        const s = f / (f + z);
        return { x: cx + x * scale * s, y: base - p[1] * scale * s + z * 6, z, s };
      };
      // floor ring
      for (const p of ring) {
        const q = project(p);
        ctx.fillStyle = `rgba(255,255,255,${0.2 + (0.25 * (1 - q.z / 0.6)) / 2})`;
        ctx.fillRect(q.x - 0.8, q.y - 0.8, 1.6, 1.6);
      }
      const proj = body.map((p) => ({ ...project(p), wy: p[1] }));
      proj.sort((p, q) => q.z - p.z);
      for (const q of proj) {
        const depth = Math.max(0, Math.min(1, (0.25 - q.z) / 0.5)); // 1 = front
        const near = Math.max(0, 1 - Math.abs(q.wy - scan) / 0.09);
        const alpha = 0.18 + depth * 0.62 + near * 0.4;
        const r = (0.8 + depth * 0.85 + near * 1.3) * q.s;
        ctx.fillStyle = near > 0.05 ? `rgba(255,163,123,${Math.min(1, alpha)})` : `rgba(226,240,242,${alpha})`;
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
