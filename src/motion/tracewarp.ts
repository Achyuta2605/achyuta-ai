import * as THREE from "three";
import { box, clamp, ease, glow, lerp, mat, mesh, pop, put, rail, window_, type Label, type SceneDef } from "./kit";

// TraceWarp: a recorded run, replayed with one change. The paths split at step 3 and still reach the same answer.
const D = [5, 4.4, 4, 4.2, 3.8];
export const starts = D.map((_, i) => D.slice(0, i).reduce((a, b) => a + b, 0));
export const total = D.reduce((a, b) => a + b, 0);
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const INK = "#0b2027", TEAL = "#0e4753";

type Kind = "search" | "list" | "read";
const REC: Kind[] = ["search", "search", "list", "read", "read"];
const REP: Kind[] = ["search", "search", "search", "read", "read"];
const X = [-7, -4.5, -2, 0.5, 3];
const ZR = -1.7, ZP = [1.5, 1.5, 3, 3.3, 2.7];

export function build(): SceneDef {
  const root = new THREE.Group();
  const white = mat("#f7f8f7"), soft = mat("#ffd9c6"), ink = mat(INK, { roughness: 0.35 }), teal = mat(TEAL, { roughness: 0.4 });
  const add = <T extends THREE.Object3D>(o: T, p: THREE.Object3D = root) => { p.add(o); return o; };

  const glyph = (k: Kind, m: THREE.Material) => {
    const g = new THREE.Group();
    if (k === "search") { const r = add(put(mesh(new THREE.TorusGeometry(0.3, 0.075, 14, 40), m), -0.1, 0, -0.1), g); r.rotation.x = Math.PI / 2; const h = add(put(box(0.44, 0.13, 0.15, m, 0.05), 0.28, 0, 0.28), g); h.rotation.y = -Math.PI / 4; }
    if (k === "list") for (const z of [-0.3, 0, 0.3]) add(put(box(0.8, 0.12, 0.14, m, 0.05), 0, 0, z), g);
    if (k === "read") { add(put(box(0.8, 0.1, 1, m, 0.04), 0, 0, 0), g); for (const z of [-0.24, 0, 0.24]) add(put(box(0.5, 0.05, 0.09, m === ink ? white : teal, 0.02), z > 0.1 ? -0.09 : 0, 0.06, z), g); }
    return g;
  };
  const tile = (k: Kind, x: number, z: number, changed = false) => {
    const g = add(put(new THREE.Group(), x, 0, z));
    add(put(box(1.65, 0.62, 1.65, changed ? teal : white, 0.18), 0, 0.31, 0), g);
    add(put(glyph(k, changed ? white : ink), 0, 0.68, 0), g);
    return g;
  };
  const rec = REC.map((k, i) => tile(k, X[i], ZR));
  const rep = REP.map((k, i) => tile(k, X[i], ZP[i], i === 2));

  const END = V(5.9, 0.22, 0.2);
  const lane = (zs: number[]) => new THREE.CatmullRomCurve3([V(-8.6, 0.22, zs[0]), ...X.map((x, i) => V(x, 0.22, zs[i])), END], false, "centripetal");
  const recLane = lane(X.map(() => ZR)), repLane = lane(ZP);
  const recRail = add(rail(recLane, white, 0.07, 160)), repRail = add(rail(repLane, teal, 0.07, 160));
  const count = (m: THREE.Mesh) => m.geometry.index!.count;
  const nRec = count(recRail), nRep = count(repRail);

  // Playhead that records, then replays.
  const headM = glow("#ffffff", 0.5);
  const head = add(new THREE.Group());
  for (const z of [-1.15, 1.15]) add(put(box(0.18, 2, 0.18, headM, 0.06), 0, 1, z), head);
  add(put(box(0.18, 0.18, 2.48, headM, 0.06), 0, 2, 0), head);

  // Recorded answers handed to the replay.
  const beads = X.map(() => add(mesh(new THREE.SphereGeometry(0.2, 24, 18), glow("#ffffff", 0.6))));

  // Same answer.
  const ans = add(put(new THREE.Group(), END.x + 0.9, 0, END.z));
  add(put(box(2.3, 0.8, 2.3, teal, 0.24), 0, 0.4, 0), ans);
  const tick = add(put(new THREE.Group(), 0, 0.9, 0), ans);
  tick.rotation.y = 0.5; // squared up to the viewer
  const a = add(put(box(0.76, 0.16, 0.24, white, 0.06), -0.38, 0, 0.22), tick); a.rotation.y = -Math.PI / 4;
  const c = add(put(box(1.2, 0.16, 0.24, white, 0.06), 0.18, 0, 0.02), tick); c.rotation.y = Math.PI / 4;

  // Cost of all 30 runs, one tower per lane.
  const H = 4.6;
  const tower = (z: number, m: THREE.Material) => { const g = add(put(new THREE.Group(), z > -2 ? 9.7 : 12.6, 0, z)); add(put(box(2, 0.2, 2, soft, 0.1), 0, 0.1, 0), g); const bar = add(put(box(1.3, 1, 1.3, m, 0.02), 0, 0.7, 0), g); return bar; };
  const tRec = tower(-0.9, white), tRep = tower(-2.1, teal);

  let focus = V(-3, 0, 0);
  return {
    root, from: [5.6, 8.2, 12.5], fromNarrow: [10, 9.4, 10],
    wide: (time) => { const t = time % total, k = ease(t, starts[3] - 1, starts[3] + 0.6) * (1 - ease(t, total - 0.7, total)); return { x: lerp(-2, 2, k), y: lerp(1, 1.5, k), z: lerp(-0.7, 0, k), w: lerp(17, 24, k), h: lerp(8.4, 10, k) }; },
    close: () => ({ x: focus.x, y: 1.5, z: focus.z, w: 11.6, h: 11 }),
    update(time) {
      const t = ((time % total) + total) % total;
      const out = 1 - ease(t, total - 0.55, total - 0.05);
      const rs = lerp(-8.4, 4.2, ease(t, 0.3, 4.4));
      const t1 = starts[1], t2 = starts[2], t3 = starts[3], t4 = starts[4];
      // Replay runs steps 1 and 2, stops on the change, then carries on.
      const ps = t < t2 ? lerp(-8.4, -3.4, ease(t, t1 + 0.4, t2 - 0.3)) : lerp(-3.4, 4.2, ease(t, t2 + 0.1, t2 + 0.9) * 0.24 + ease(t, t2 + 2.1, t3 - 0.1) * 0.76);
      const labels: Label[] = [];

      rec.forEach((g, i) => { const when = 0.3 + 4.1 * 0.5 + (Math.asin(clamp(((X[i] + 8.4) / 12.6) * 2 - 1, -1, 1)) / Math.PI) * 3.4; const k = pop(t, when) * out; g.scale.setScalar(Math.max(0.001, k)); g.visible = k > 0.01; });
      const passed = (i: number) => clamp((ps - X[i] + 0.7) / 0.9);
      rep.forEach((g, i) => { const v = passed(i), k = (v >= 1 ? 1 : v <= 0 ? 0 : 1 + 2.1 * Math.pow(v - 1, 3) + 1.1 * Math.pow(v - 1, 2)) * out; g.scale.setScalar(Math.max(0.001, k)); g.visible = k > 0.01; });
      const hit = window_(t, t2 + 0.7, t2 + 2.2, 0.3); rep[2].position.y = hit * 0.55;

      const frac = (x: number) => clamp((x + 8.6) / 14.5);
      const done = ease(t, t3 - 0.6, t3 + 0.2);
      recRail.geometry.setDrawRange(0, Math.floor((nRec * lerp(frac(rs), 1, ease(t, 4.2, 5)) * out) / 60) * 60);
      repRail.geometry.setDrawRange(0, Math.floor((nRep * lerp(t < t1 + 0.4 ? 0 : frac(ps), 1, done) * out) / 60) * 60);

      const first = t < 4.6;
      head.visible = window_(t, 0.1, 4.6) > 0 || window_(t, t1 + 0.1, t3) > 0;
      const hk = first ? window_(t, 0.1, 4.6, 0.3) : window_(t, t1 + 0.1, t3 - 0.1, 0.3);
      const hx = first ? rs : ps;
      const zAt = first ? ZR : (() => { let i = 0; while (i < X.length - 2 && hx > X[i + 1]) i++; return lerp(ZP[i], ZP[i + 1], ease(hx, X[i], X[i + 1])); })();
      head.position.set(hx, 0, zAt); head.scale.setScalar(Math.max(0.001, hk));

      beads.forEach((b, i) => { const k = i === 2 ? 0 : clamp((ps - X[i] + 1.5) / 1.3); b.visible = k > 0 && k < 1 && !first; b.position.set(X[i], 0.9 + Math.sin(k * Math.PI) * 1.7, lerp(ZR, ZP[i], k)); });

      const ak = pop(t, t4 + 0.2, 0.7) * out, ap = pop(t, t3 - 0.7, 0.6) * out;
      ans.scale.setScalar(Math.max(0.001, ap)); ans.visible = ap > 0.01; tick.scale.set(Math.max(0.001, ak), Math.max(0.001, ak), Math.max(0.001, ak * 1.55));

      const rise = ease(t, t3, t3 + 0.9) * out, drop = ease(t, t3 + 1.3, t3 + 2.6);
      const set = (bar: THREE.Mesh, h: number) => { const v = Math.max(0.001, h); bar.scale.y = v; bar.position.y = 0.2 + v / 2; bar.parent!.visible = rise > 0.01; bar.parent!.scale.setScalar(Math.max(0.001, clamp(rise * 3))); };
      const hRep = H * rise * lerp(1, 0.052, drop); set(tRec, H * rise); set(tRep, hRep);

      const f = t < t1 ? V(rs * 0.7, 0, ZR * 0.6) : t < t3 - 0.3 ? V(ps * 0.8, 0, 0.8) : V(8.4, 0, -0.4);
      focus = f; f.x = clamp(f.x, -4.6, 8.4);

      const cost = Math.round(lerp(286, 15, drop)) / 1000;
      labels.push(
        { id: "rec", at: V(-9.9, 0.4, ZR), text: "Recorded run", show: clamp(rec[0].scale.x) * out, tone: "plain" },
        { id: "rep", at: V(-9.6, 0.4, ZP[0]), text: "Replay", show: clamp(rep[0].scale.x) * out, tone: "plain" },
        { id: "chg", at: V(X[2], 2.2, ZP[2]), text: "Changed here", show: window_(t, t2 + 0.8, total - 0.6, 0.3), tone: "solid" },
        { id: "c1", at: V(9.7, H + 0.6, -0.9), text: "$0.286", show: rise },
        { id: "c2", at: V(12.6, hRep + 0.6, -2.1), text: `$${cost.toFixed(3)}`, show: rise },
        { id: "pct", at: V(12.6, hRep + 1.75, -2.1), text: "−95%", show: window_(t, t3 + 2.5, total - 0.6, 0.3), tone: "solid" },
        { id: "ans", at: V(END.x + 0.9, 2.15, END.z), text: "Same answer", show: window_(t, t4 + 0.4, total - 0.6, 0.3), tone: "go" },
      );
      return labels;
    },
  };
}
