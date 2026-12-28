// The builder: a point-cloud person, about 1.75 units tall, standing on y = 0.
export type V3 = [number, number, number];

/* ---------- point-cloud human, built once ---------- */
export function buildBody(): V3[] {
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
