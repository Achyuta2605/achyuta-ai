import * as THREE from "three";
import { buildBody } from "./body";
import { box, clamp, ease, glow, lerp, mat, mesh, pop, put, rail, window_, type Label, type SceneDef } from "./kit";

// My Abilities: one AI system, built in eight steps. Each step is a station around the
// centre, and each one adds a floor to the system that stands there at the end.
const D = [5.6, 5, 5.8, 5.6, 6.4, 6, 5.4, 5.8, 6.6];
export const starts = D.map((_, i) => D.slice(0, i).reduce((a, b) => a + b, 0));
export const total = D.reduce((a, b) => a + b, 0);

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const GO = "#5ee6a4", STOP = "#ff4b33", WAIT = "#ffc24a", TEAL = "#0e4753", WARM = "#ffa37b";
const GAP = 9, TOP = 0.3;
const CELLS = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]].map(([x, z]) => V(x * GAP, 0, z * GAP));

export function build(): SceneDef {
  const root = new THREE.Group();
  const white = mat("#f8faf9"), dim = mat("#d3e0e1"), ink = mat("#0b2027", { roughness: 0.35 }), teal = mat(TEAL, { roughness: 0.4 }), warm = mat(WARM), slot = mat("#b7cfd2");
  const go = glow(GO, 0.8), stop = glow(STOP, 0.7);
  const add = <T extends THREE.Object3D>(o: T, p: THREE.Object3D = root) => { p.add(o); return o; };
  const grow = (o: THREE.Object3D, k: number) => { o.visible = k > 0.01; o.scale.setScalar(Math.max(0.01, k)); };
  const ball = (r: number, m: THREE.Material) => mesh(new THREE.SphereGeometry(r, 24, 18), m);
  const tube = (r: number, h: number, m: THREE.Material) => mesh(new THREE.CylinderGeometry(r, r, h, 40), m);
  const person = (m: THREE.Material) => { const g = new THREE.Group(); add(put(mesh(new THREE.CapsuleGeometry(0.27, 0.55, 8, 20), m), 0, 0.56, 0), g); add(put(ball(0.23, m), 0, 1.33, 0), g); return g; };
  const page = (m: THREE.Material = white) => { const g = new THREE.Group(); add(box(0.7, 0.07, 0.9, m, 0.03), g); for (const z of [-0.22, 0, 0.22]) add(put(box(z > 0.1 ? 0.28 : 0.46, 0.03, 0.07, ink, 0.01), z > 0.1 ? -0.09 : 0, 0.05, z), g); return g; };
  const tick = (m: THREE.Material) => { const g = new THREE.Group(); const a = add(put(box(0.34, 0.12, 0.1, m, 0.03), -0.17, -0.06, 0), g); a.rotation.z = -Math.PI / 4; const b = add(put(box(0.6, 0.12, 0.1, m, 0.03), 0.13, 0.04, 0), g); b.rotation.z = Math.PI / 4; return g; };
  /** Colour of one material at a moment. */
  const paint = (m: THREE.MeshStandardMaterial, c: string, k = 0.2) => { m.color.set(c); m.emissive.set(c); m.emissiveIntensity = k; };
  const own = (c = "#f8faf9") => mat(c);

  let labels: Label[] = [];
  type Station = (u: number, time: number) => void;
  const stations: { g: THREE.Group; at: THREE.Vector3; run: Station }[] = [];
  const station = (make: (g: THREE.Group, say: (id: string, x: number, y: number, z: number, text: string, show: number, tone?: Label["tone"]) => void) => Station) => {
    const i = stations.length, at = CELLS[i], g = add(put(new THREE.Group(), at.x, TOP, at.z));
    add(put(box(7.6, 0.16, 7.6, slot, 0.07), at.x, 0.08, at.z));
    stations.push({ g, at, run: make(g, (id, x, y, z, text, show, tone = "solid") => labels.push({ id: `${i}${id}`, at: V(at.x + x, TOP + y, at.z + z), text, show, tone })) });
  };
  const floor = CELLS.map((c) => add(put(box(7.6, 0.3, 7.6, white, 0.14), c.x, 0.15, c.z)));

  const wrap = (time: number) => ((time % total) + total) % total;

  // 1. Work passes between desks. It piles up at one of them, and a target is agreed.
  station((g, say) => {
    const xs = [-2.3, 0, 2.3], pileM = glow(WAIT, 0.5);
    const desks = xs.map((x) => { const d = add(put(new THREE.Group(), x, 0, -0.6), g); add(put(box(1.65, 0.16, 1.3, teal, 0.06), 0, 0.85, 0), d); for (const s of [-1, 1]) add(put(box(0.14, 0.8, 1, teal, 0.05), s * 0.65, 0.4, 0), d); add(put(person(warm), 0, 0, -1.15), d); return d; });
    const pile = Array.from({ length: 8 }, (_, i) => { const p = add(page(), g); p.rotation.y = (i % 3 - 1) * 0.14; return p; });
    const lamp = add(put(mesh(new THREE.TorusGeometry(1.2, 0.07, 12, 60), pileM), 0, 0.08, -0.6), g); lamp.rotation.x = Math.PI / 2;
    return (u) => {
      desks.forEach((d, i) => grow(d, pop(u, 0.25 + i * 0.15)));
      // Sheets arrive at the middle desk faster than they leave it.
      pile.forEach((p, i) => { const a = 0.8 + i * 0.27, k = ease(u, a, a + 0.55), leave = i === 0 ? ease(u, 2, 2.8) : 0; grow(p, pop(u, a - 0.15, 0.3)); p.position.set(lerp(lerp(-2.3, 0, k), 2.3, leave), 0.98 + Math.sin(k * Math.PI) * 0.7 + Math.sin(leave * Math.PI) * 0.7 + (leave > 0.5 ? 0 : Math.max(0, i - 1) * 0.12) * k, -0.6); });
      const hot = ease(u, 2.4, 2.9); grow(lamp, hot); pileM.emissiveIntensity = 0.7 + 0.25 * Math.sin(u * 7);
      say("slow", 0, 2.75, -0.6, "Slowest step", window_(u, 2.5, 3.9), "wait");
    };
  });

  // 2. Four ways to build it. The simplest one that works starts running.
  station((g, say) => {
    const names = ["Prompting", "RAG", "Agent", "Fine-tuning"], zs = [2.1, 0.7, -0.7, -2.1], tall = [0.5, 0.95, 1.4, 1.85];
    const from = V(-2.6, 0.3, 0); add(put(tube(0.5, 0.5, ink), from.x, 0.25, 0), g);
    const ms = names.map(() => own()), rm = names.map(() => own("#d3e0e1"));
    const pads = names.map((_, i) => { add(rail(new THREE.CubicBezierCurve3(from, V(-0.8, 0.3, 0), V(-1, 0.3, zs[i]), V(1.1, 0.3, zs[i])), rm[i], 0.07, 40), g); return add(put(box(1.15, tall[i], 1.05, ms[i], 0.12), 1.8, tall[i] / 2, zs[i]), g); });
    const gear = add(put(new THREE.Group(), 1.8, 0.75, zs[0]), g); add(tube(0.36, 0.2, ink), gear); for (let i = 0; i < 8; i++) { const c = add(box(0.16, 0.2, 0.18, ink, 0.03), gear); c.position.set(Math.cos(i * Math.PI / 4) * 0.42, 0, Math.sin(i * Math.PI / 4) * 0.42); c.rotation.y = -i * Math.PI / 4; }
    const dot = add(ball(0.2, glow(WARM, 1)), g);
    return (u, time) => {
      const pick = ease(u, 2.9, 3.3);
      pads.forEach((p, i) => { const k = pop(u, 0.3 + i * 0.12), seen = window_(u, 0.9 + i * 0.5, 1.4 + i * 0.5, 0.12); p.visible = k > 0.01; p.scale.set(Math.max(0.01, k), Math.max(0.01, k * (i ? lerp(1, 0.25, pick) : 1)), Math.max(0.01, k)); p.position.y = (tall[i] * p.scale.y) / 2;
        paint(ms[i], !i && pick > 0.5 ? GO : seen > 0.4 ? WARM : "#f8faf9", !i && pick > 0.5 ? 0.25 : 0); paint(rm[i], !i && pick > 0.5 ? GO : "#c3d5d7", 0.1);
        say(`n${i}`, 1.8, tall[i] + 0.55, zs[i], names[i], seen); });
      grow(gear, pop(u, 3.2)); gear.rotation.y = time * 2.4;
      const run = clamp((u - 3.2) / 0.3) * ((time * 0.9) % 1); dot.visible = u > 3.3; dot.position.set(lerp(-2.4, 1.1, run), 0.42, lerp(0, zs[0], ease(run, 0.15, 0.9)));
      say("ok", 1.8, 1.6, zs[0], "Simplest that works", window_(u, 3.2, 4.8), "go");
    };
  });

  // 3. A question pulls the right pages. A locked one stays shut. The answer names its source.
  station((g, say) => {
    const rack = add(put(new THREE.Group(), 0.5, 0, -2.2), g);
    for (const y of [0.08, 1.2, 2.32, 3.4]) add(put(box(5, 0.13, 1.1, white, 0.04), 0, y, 0), rack);
    for (const x of [-2.5, 2.5]) add(put(box(0.14, 3.5, 1.1, white, 0.04), x, 1.74, 0), rack);
    const cols = [teal, dim, warm, dim, teal, dim];
    const books: THREE.Mesh[] = [];
    for (let r = 0; r < 3; r++) for (let i = 0; i < 11; i++) { const h = 0.72 + ((i * 7 + r * 5) % 4) * 0.06; books.push(add(put(box(0.32, h, 0.8, cols[(i + r * 2) % 6], 0.04), -2.1 + i * 0.42, 0.16 + r * 1.12 + h / 2, 0), rack)); }
    const home = books.map((b) => b.position.clone());
    const pulls = [4, 18, 28], locked = 14;
    const lock = add(put(new THREE.Group(), home[locked].x, home[locked].y, 0.6), rack); add(box(0.5, 0.4, 0.2, stop, 0.06), lock); add(put(mesh(new THREE.TorusGeometry(0.16, 0.05, 10, 30, Math.PI), stop), 0, 0.2, 0), lock);
    const ask = add(put(ball(0.36, glow(WARM, 0.9)), 0, 0, 0), g);
    const ans = add(put(new THREE.Group(), 0.7, 0, 1.9), g); add(put(box(2.5, 0.16, 1.9, white, 0.06), 0, 0.08, 0), ans);
    const lines = [-0.5, -0.15, 0.2].map((z, i) => add(put(box(i === 2 ? 1.1 : 1.8, 0.06, 0.15, ink, 0.02), i === 2 ? -0.35 : 0, 0.19, z), ans));
    const cite = add(put(box(0.62, 0.1, 0.32, go, 0.05), 0.75, 0.2, 0.62), ans);
    return (u) => {
      grow(rack, pop(u, 0.2)); grow(ans, pop(u, 2.6));
      const s = ease(u, 1, 1.7); grow(ask, pop(u, 0.5) * (1 - ease(u, 1.7, 2.1))); ask.position.set(lerp(-2.2, 0.4, s), 1 + Math.sin(s * Math.PI) * 0.8, lerp(1.6, -1.2, s));
      books.forEach((b, i) => { b.position.copy(home[i]); b.rotation.set(0, 0, 0); b.scale.setScalar(1); });
      pulls.forEach((n, i) => { const out = ease(u, 1.8 + i * 0.15, 2.3 + i * 0.15), fly = ease(u, 2.7 + i * 0.3, 3.4 + i * 0.3), b = books[n]; b.position.set(lerp(home[n].x, 0.2, fly), lerp(home[n].y, 0.3, fly) + Math.sin(fly * Math.PI) * 0.5, out * 0.75 + fly * 3.3); b.scale.setScalar(Math.max(0.01, 1 - ease(fly, 0.75, 1))); });
      const no = window_(u, 2.2, 3.5, 0.2); books[locked].position.z = Math.sin(u * 30) * 0.05 * no; grow(lock, pop(u, 2.1, 0.35));
      lines.forEach((l, i) => { const k = ease(u, 3.2 + i * 0.3, 3.6 + i * 0.3); l.visible = k > 0.01; l.scale.x = Math.max(0.01, k); });
      grow(cite, pop(u, 4.2));
      say("q", ask.position.x, ask.position.y + 0.6, ask.position.z, "Question", window_(u, 0.6, 1.7));
      say("no", 0.5 + home[locked].x, home[locked].y + 0.75, -1.5, "No access", window_(u, 2.2, 3.5), "stop");
      say("src", 2.9, 0.75, 2.6, "Source cited", window_(u, 4.2, 5.6), "go");
    };
  });

  // 4. Everything goes through the same test. The flashy demo fails it; the solid answer passes.
  station((g, say) => {
    add(put(box(6.6, 0.3, 1.5, dim, 0.12), 0, 0.15, 0.6), g);
    const gate = add(put(new THREE.Group(), 0, 0, 0.6), g), lampM = glow("#ffffff", 0.5);
    for (const s of [-1, 1]) add(put(box(0.7, 2.6, 0.45, teal, 0.12), 0, 1.3, s * 1.05), gate);
    add(put(box(0.7, 0.55, 2.55, teal, 0.14), 0, 2.7, 0), gate); add(put(box(0.74, 0.12, 1.6, lampM, 0.04), 0, 2.38, 0), gate);
    const board = add(put(new THREE.Group(), 0, 0, -2.4), g); add(put(box(3.6, 2.6, 0.2, white, 0.1), 0, 1.7, 0), board);
    const rows = [0, 1, 2, 3].map((i) => { const r = add(put(new THREE.Group(), 0, 2.6 - i * 0.58, 0.14), board); add(put(box(1.9, 0.14, 0.06, ink, 0.02), 0.45, 0, 0), r); add(put(box(0.34, 0.34, 0.08, go, 0.05), -1.1, 0, 0), r); return r; });
    const gem = add(new THREE.Group(), g); add(mesh(new THREE.OctahedronGeometry(0.62), glow(WARM, 1)), gem); for (let i = 0; i < 5; i++) { const a = i * Math.PI * 0.4; add(put(ball(0.09, glow(WAIT, 1)), Math.cos(a) * 0.95, Math.sin(a * 2) * 0.3, Math.sin(a) * 0.95), gem); }
    const okM = own(), block = add(box(0.95, 0.95, 0.95, okM, 0.16), g); const mark = add(put(tick(white), 0, 0.02, 0.5), block);
    return (u, time) => {
      grow(gate, pop(u, 0.2)); grow(board, pop(u, 0.35)); rows.forEach((r, i) => grow(r, pop(u, 0.55 + i * 0.13, 0.35)));
      const a = ease(u, 1, 2.1), f = ease(u, 2.5, 3.1); grow(gem, pop(u, 0.8) * (1 - ease(u, 2.9, 3.3))); gem.position.set(lerp(-2.7, 0, a), 1.15 - f * 0.5 + Math.sin(f * Math.PI) * 0.7, 0.6 + f * 2.6); gem.rotation.y = time * 3;
      const b = ease(u, 2.9, 3.9), c = ease(u, 4.1, 4.8); grow(block, pop(u, 2.7)); block.position.set(lerp(lerp(-2.7, 0, b), 2.6, c), 0.8, 0.6); const passed = u > 4;
      paint(okM, passed ? GO : "#f8faf9", passed ? 0.2 : 0); mark.visible = passed;
      const lamp = u > 2.05 && u < 2.9 ? STOP : passed ? GO : "#ffffff"; lampM.color.set(lamp).multiplyScalar(0.35); lampM.emissive.set(lamp);
      say("set", 0, 3.45, -2.4, "Eval set", window_(u, 0.6, 5.4), "plain");
      say("demo", gem.position.x, 2.1, 0.6, "Flashy demo", window_(u, 0.9, 1.9)); say("fail", 0, 3.35, 1.2, "Failed", window_(u, 2.1, 3.1), "stop");
      say("real", block.position.x, 1.65, 0.6, "Solid answer", window_(u, 2.95, 3.8)); say("pass", block.position.x, 1.75, 0.6, "Passed", window_(u, 4.05, 5.4), "go");
    };
  });

  // 5. A risky action waits for a person. A model fails and the backup takes over.
  station((g, say) => {
    add(put(box(6.4, 0.12, 0.9, dim, 0.05), 0, 0.06, 1.9), g);
    const post = add(put(new THREE.Group(), 0.3, 0, 1.2), g); add(put(box(0.5, 1.2, 0.5, teal, 0.1), 0, 0.6, 0), post);
    const armM = glow(STOP, 0.6), arm = add(put(new THREE.Group(), 0, 1.05, 0.1), post); add(put(box(0.16, 0.18, 1.9, armM, 0.05), 0, 0, 0.75), arm);
    const who = add(put(person(warm), 1.7, 0, 0.7), g), btnM = glow(WAIT, 0.6); const desk = add(put(new THREE.Group(), 2.6, 0, 0.7), g); add(put(box(0.8, 0.7, 0.8, white, 0.1), 0, 0.35, 0), desk); const btn = add(put(tube(0.24, 0.2, btnM), 0, 0.78, 0), desk);
    const actM = own(), act = add(box(0.8, 0.8, 0.8, actM, 0.15), g);
    const hub = add(put(tube(0.42, 0.5, ink), -2.6, 0.25, -1.7), g), ms = [own(), own()], rm = [own(), own()], zs = [-0.9, -2.7];
    const models = zs.map((z, i) => { add(rail(new THREE.CubicBezierCurve3(V(-2.6, 0.35, -1.7), V(-1.2, 0.35, -1.7), V(-1, 0.35, z), V(0.6, 0.35, z)), rm[i], 0.08, 30), g); const m = add(put(new THREE.Group(), 1.4, 0, z), g); add(put(box(1.5, 1.35, 1.2, ms[i], 0.18), 0, 0.68, 0), m); for (const y of [0.45, 0.85]) add(put(box(1, 0.1, 0.05, ink, 0.02), 0, y, 0.61), m); return m; });
    const dots = [0, 0.33, 0.66].map(() => add(ball(0.17, glow(WARM, 1)), g));
    const paths = zs.map((z) => new THREE.CubicBezierCurve3(V(-2.6, 0.42, -1.7), V(-1.2, 0.42, -1.7), V(-1, 0.42, z), V(0.6, 0.42, z)));
    return (u, time) => {
      grow(post, pop(u, 0.2)); grow(who, pop(u, 0.3)); grow(desk, pop(u, 0.35)); grow(hub, pop(u, 0.3)); models.forEach((m, i) => grow(m, pop(u, 0.4 + i * 0.1)));
      const wait = window_(u, 1.4, 2.5, 0.15), yes = u > 2.5, s = ease(u, 0.6, 1.4) * 0.4 + ease(u, 2.7, 3.6) * 0.6;
      grow(act, pop(u, 0.4) * (1 - ease(u, 3.5, 3.9))); act.position.set(lerp(-2.8, 2.8, s), 0.55, 1.95); paint(actM, yes ? GO : wait > 0.4 ? WAIT : "#f8faf9", yes || wait > 0.4 ? 0.2 : 0);
      const up = ease(u, 2.4, 2.8) * (1 - ease(u, 3.7, 4.1)); arm.rotation.x = -up * 1.35; armM.color.set(up > 0.5 ? GO : STOP).multiplyScalar(0.35); armM.emissive.set(up > 0.5 ? GO : STOP);
      btn.position.y = 0.78 - window_(u, 2.25, 2.6, 0.1) * 0.1; btnM.emissiveIntensity = 0.4 + wait * (0.4 + 0.3 * Math.sin(u * 10)); who.position.x = 1.7 + ease(u, 2, 2.3) * 0.2;
      const down = ease(u, 4, 4.25) * (1 - ease(wrap(time), starts[8], starts[8] + 0.6)), swap = u > 4.6; models[0].rotation.z = -down * 0.16; models[0].position.x = 1.4 + Math.exp(-Math.max(0, u - 4) * 6) * Math.sin(Math.max(0, u - 4) * 45) * 0.12 * down;
      paint(ms[0], down > 0.5 ? STOP : "#f8faf9", down * 0.25); paint(ms[1], swap ? GO : "#f8faf9", swap ? 0.2 : 0); paint(rm[0], down > 0.5 ? STOP : "#8fb0b4", 0); paint(rm[1], swap ? GO : "#c3d5d7", 0.1);
      dots.forEach((d, i) => { const k = (time * 0.7 + i / 3) % 1, live = u > 0.8 && (u < 4 || swap); d.visible = live; if (live) d.position.copy(paths[swap ? 1 : 0].getPointAt(k)); });
      say("w", act.position.x, 1.45, 1.95, "Risky action", window_(u, 0.5, 1.4)); say("n", act.position.x, 1.45, 1.95, "Needs approval", window_(u, 1.45, 2.5), "wait"); say("y", act.position.x, 1.45, 1.95, "Approved", window_(u, 2.55, 3.6), "go");
      say("d", 1.4, 1.95, zs[0], "Model down", window_(u, 4.1, 4.9), "stop"); say("b", 1.4, 1.95, zs[1], "Backup takes over", window_(u, 4.95, 6.3), "go");
    };
  });

  // 6. Most tasks go to the small model, repeats come from the cache, and the cost falls.
  station((g, say) => {
    const hub = V(-1.9, 0.45, 0.2), small = V(1.2, 0, 1.9), large = V(0.9, 0, -2), cache = V(-1.9, 0, 2.7);
    const router = add(put(tube(0.62, 0.7, ink), hub.x, 0.35, hub.z), g); const ringM = glow(WARM, 0.9), ring = add(put(mesh(new THREE.TorusGeometry(0.42, 0.07, 12, 40), ringM), hub.x, 0.74, hub.z), g); ring.rotation.x = Math.PI / 2;
    const sm = own(), sBox = add(put(box(1.1, 0.8, 1.1, sm, 0.16), small.x, 0.4, small.z), g), lBox = add(put(box(2, 2.1, 1.9, teal, 0.2), large.x, 1.05, large.z), g);
    const cm = own("#d3e0e1"), cBox = add(put(tube(0.62, 0.55, cm), cache.x, 0.28, cache.z), g);
    const curve = (to: THREE.Vector3) => new THREE.QuadraticBezierCurve3(hub, V((hub.x + to.x) / 2 + 0.3, 0.45, hub.z + (to.z - hub.z) * 0.2), V(to.x, 0.45, to.z));
    const lanes = { small: curve(small), large: curve(large), cache: curve(cache) }; Object.values(lanes).forEach((c) => add(rail(c, slot, 0.07, 30), g));
    const tasks = (["large", "small", "small", "small", "small"] as const).map((to, i) => ({ to, at: 0.7 + i * 0.42, m: add(box(0.4, 0.4, 0.4, warm, 0.1), g) }));
    const rep = add(ball(0.24, glow(GO, 0.9)), g);
    const meter = add(put(new THREE.Group(), 3, 0, 0.1), g); add(put(box(0.9, 0.16, 0.9, white, 0.06), 0, 0.08, 0), meter); const bar = add(put(box(0.56, 1, 0.56, warm, 0.02), 0, 0.6, 0), meter);
    return (u) => {
      [router, ring].forEach((o) => grow(o, pop(u, 0.2))); grow(lBox, pop(u, 0.3)); grow(sBox, pop(u, 0.4)); grow(cBox, pop(u, 0.5)); grow(meter, pop(u, 0.6));
      tasks.forEach(({ to, at, m }) => { const come = ease(u, at, at + 0.4), k = ease(u, at + 0.4, at + 1.1); grow(m, pop(u, at, 0.3) * (1 - ease(k, 0.8, 1))); if (k > 0) m.position.copy(lanes[to].getPointAt(k)).y += 0.25; else m.position.set(lerp(-3.4, hub.x, come), 1.05, hub.z); });
      paint(sm, window_(u, 1.9, 3.9, 0.2) > 0.4 ? GO : "#f8faf9", 0.12);
      const c1 = ease(u, 3.9, 4.25), c2 = ease(u, 4.25, 4.6); rep.visible = u > 3.6 && u < 5; rep.position.copy(lanes.cache.getPointAt(clamp(c1 - c2))).y += 0.3; if (u < 3.9) rep.position.x = lerp(-3.4, hub.x, ease(u, 3.6, 3.9));
      paint(cm, u > 4.2 ? GO : "#d3e0e1", u > 4.2 ? 0.2 : 0);
      const h = 3.2 * (0.12 + 0.88 * ease(u, 0.7, 1.3)) * lerp(1, 0.28, ease(u, 1.9, 5)); bar.scale.y = h; bar.position.y = 0.16 + h / 2;
      say("s", small.x, 1.3, small.z, "Small model", window_(u, 1.8, 3.8), "go"); say("l", large.x, 2.55, large.z, "Large model", window_(u, 0.9, 5.8), "plain");
      say("c", cache.x + 0.5, 0.95, cache.z, "Cached answer", window_(u, 4.2, 5.8), "go"); say("m", 3, h + 0.6, 0.1, "Cost", window_(u, 0.9, 5.8));
    };
  });

  // 7. The doors open to real users, with gauges watching.
  station((g, say) => {
    const wall = add(put(new THREE.Group(), 0, 0, -1.7), g); for (const s of [-1, 1]) add(put(box(1.9, 2.9, 0.5, teal, 0.12), s * 2.35, 1.45, 0), wall); add(put(box(6.6, 0.6, 0.55, teal, 0.14), 0, 3, 0), wall);
    const doors = [-1, 1].map((s) => add(put(box(1.4, 2.7, 0.18, warm, 0.05), s * 0.7, 1.36, 0), wall));
    const crowd = Array.from({ length: 9 }, (_, i) => ({ m: add(person(i % 3 === 0 ? teal : i % 3 === 1 ? warm : white), g), x: -1.9 + (i % 3) * 1.6 + (Math.floor(i / 3) % 2) * 0.5, z: 2.9 - Math.floor(i / 3) * 1.25, at: 1.4 + i * 0.22 }));
    const dials = ["Quality", "Latency", "Cost"].map((name, i) => { const d = add(put(new THREE.Group(), -2.1 + i * 2.1, 3.95, -1.7), g); const f = add(tube(0.62, 0.16, white), d); f.rotation.x = Math.PI / 2; const arc = add(put(mesh(new THREE.TorusGeometry(0.46, 0.06, 10, 40, Math.PI), go), 0, 0, 0.1), d); arc.castShadow = false; const n = add(put(new THREE.Group(), 0, 0, 0.12), d); add(put(box(0.07, 0.42, 0.05, ink, 0.02), 0, 0.2, 0), n); return { name, d, n }; });
    return (u, time) => {
      grow(wall, pop(u, 0.2)); const open = ease(u, 0.9, 1.6); doors.forEach((d, i) => { d.position.x = (i ? 1 : -1) * (0.7 + open * 1.35); });
      crowd.forEach((c) => { const k = ease(u, c.at, c.at + 1.3); c.m.visible = u > c.at - 0.1 && open > 0.6; c.m.position.set(lerp(0, c.x, ease(k, 0.35, 1)), Math.abs(Math.sin(k * Math.PI * 4)) * 0.1, lerp(-2.4, c.z, k)); });
      dials.forEach((d, i) => { grow(d.d, pop(u, 2.6 + i * 0.25)); d.n.rotation.z = lerp(1.3, -0.75, ease(u, 2.9 + i * 0.25, 3.8 + i * 0.25)) + Math.sin(time * 2 + i * 2) * 0.07; say(d.name, -2.1 + i * 2.1, 4.75, -1.7, d.name, window_(u, 2.8 + i * 0.25, 5.2), "solid"); });
      say("live", 0, 3.5, -1.5, "Live", window_(u, 1.1, 2.5), "go");
    };
  });

  // 8. A failure becomes a new test, and the next version comes out better.
  station((g, say) => {
    const R = 2.35, loop = add(put(mesh(new THREE.TorusGeometry(R, 0.09, 12, 90), slot), 0, 0.12, 0), g); loop.rotation.x = Math.PI / 2;
    const at = (a: number, y = 0.5) => V(Math.cos(a) * R, y, Math.sin(a) * R), A0 = -Math.PI * 0.75, A1 = Math.PI * 0.2;
    const p0 = at(A0, 0), p1 = at(A1, 0), vm = own(), eng = add(put(new THREE.Group(), p0.x, 0, p0.z), g); add(put(box(1.9, 1.3, 1.9, vm, 0.2), 0, 0.65, 0), eng); const crown = add(put(box(1.4, 0.6, 1.4, vm, 0.16), 0, 1.6, 0), eng); const core = add(put(mesh(new THREE.TorusGeometry(0.4, 0.09, 12, 40), glow(WARM, 1)), 0, 1.36, 0), eng); core.rotation.x = Math.PI / 2;
    const tray = add(put(new THREE.Group(), p1.x, 0, p1.z), g); add(put(box(1.9, 0.2, 1.7, white, 0.08), 0, 0.1, 0), tray); const tests = [0, 1, 2, 3].map((i) => { const b = add(put(new THREE.Group(), 0, 0.33 + i * 0.27, 0), tray); add(box(1.5, 0.21, 1.3, i === 3 ? teal : dim, 0.06), b); return b; });
    const bm = own(STOP), bug = add(box(0.62, 0.62, 0.62, bm, 0.12), g), spark = add(ball(0.22, glow(GO, 1)), g);
    return (u) => {
      grow(loop, pop(u, 0.1)); grow(eng, pop(u, 0.25)); grow(tray, pop(u, 0.4)); tests.slice(0, 3).forEach((b, i) => grow(b, pop(u, 0.5 + i * 0.1)));
      const k = ease(u, 1.4, 2.7), p = at(lerp(A0, A1, k), 0.6 + Math.sin(ease(u, 0.9, 1.4) * Math.PI) * 0.8); if (k >= 1) p.y = 1.5; grow(bug, pop(u, 0.95, 0.4) * (1 - ease(u, 2.7, 3))); if (u < 1.4) p.lerpVectors(V(p0.x, 1.2, p0.z), at(A0, 2.2), ease(u, 0.9, 1.4)); bug.position.copy(p); bug.rotation.y = k * 4; paint(bm, STOP, 0.25);
      grow(tests[3], pop(u, 2.75)); const s = ease(u, 3.3, 4.2); spark.visible = u > 3.2 && u < 4.25; spark.position.copy(at(lerp(A1, A0 + Math.PI * 2, s), 0.5));
      const v2 = u > 4.2; paint(vm, v2 ? GO : "#f8faf9", v2 ? 0.18 : 0); grow(crown, pop(u, 4.2)); core.visible = !v2; if (v2) eng.scale.setScalar(1 + 0.12 * Math.sin(ease(u, 4.2, 4.7) * Math.PI));
      say("v1", p0.x, 2, p0.z, "v1", window_(u, 0.4, 0.95)); say("bug", p.x, p.y + 0.7, p.z, "A failure", window_(u, 1, 2.6), "stop"); say("t", p1.x, 2, p1.z, "New test", window_(u, 2.85, 4.3)); say("v2", p0.x, 2.55, p0.z, "v2, better", window_(u, 4.3, 5.7), "go");
    };
  });

  // The system in the centre gains a floor with every step.
  add(put(box(7.6, 0.3, 7.6, teal, 0.14), 0, 0.15, 0));
  const FH = 0.62, floors = CELLS.map((_, i) => { const f = add(put(box(2.9 - i * 0.12, FH - 0.08, 2.9 - i * 0.12, i % 3 === 1 ? warm : white, 0.14), 0, TOP + 0.32 + i * FH, 0)); return f; });
  const pipes = CELLS.map((c) => { const m = own("#8fb0b4"), a = c.clone().setLength(c.length() * 0.58).setY(0.42), b = c.clone().setLength(1.2).setY(0.42); add(rail(new THREE.LineCurve3(a, b), m, 0.12, 2)); return { m, a, b, dot: add(ball(0.26, glow(GO, 1))) }; });
  const users = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2 + 0.2; const p = add(put(person(i % 2 ? warm : white), Math.cos(a) * 3, TOP, Math.sin(a) * 3)); return p; });
  // The target agreed in step 1 goes into the centre, and stands on top once the system reaches it.
  const aim = add(new THREE.Group()), aimM = own(WARM);
  [[0.95, white], [0.68, aimM], [0.4, white], [0.18, aimM]].forEach(([r, m], i) => { const d = add(put(tube(r as number, 0.14, m as THREE.Material), 0, 0, i * 0.05), aim); d.rotation.x = Math.PI / 2; });

  // The builder walks from step to step.
  const pts = buildBody(), dots = add(new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.0125, 1), new THREE.MeshBasicMaterial(), pts.length));
  const mx = new THREE.Matrix4(), cInk = new THREE.Color(TEAL), cHot = new THREE.Color("#ff7a45"), cNow = new THREE.Color(); pts.forEach((p, i) => { dots.setMatrixAt(i, mx.makeTranslation(...p)); dots.setColorAt(i, cInk); });
  dots.scale.setScalar(1.55); dots.frustumCulled = false; dots.castShadow = true;
  const stand = [...CELLS.map((c) => V(c.x - 3, TOP, c.z + 3)), V(-3.2, TOP, 3.2)];

  const beatAt = (t: number) => { let b = 0; while (b < D.length - 1 && t >= starts[b + 1]) b++; return b; };
  const camera = (time: number, near: { w: number; h: number }, far: { w: number; h: number; y: number }) => { const b = beatAt(wrap(time)); return b === 8 ? { x: 0, y: far.y, z: 0, w: far.w, h: far.h } : { x: CELLS[b].x, y: b === 6 ? 2.3 : 1.55, z: CELLS[b].z, ...near }; };
  return {
    root, reach: 23, from: [7, 9.6, 12], fromNarrow: [8, 10.5, 12],
    wide: (t) => camera(t, { w: 13, h: 8.7 }, { w: 34, h: 21, y: 1.9 }),
    close: (t) => camera(t, { w: 10.4, h: 9.8 }, { w: 34, h: 25, y: 1.6 }),
    update(time) {
      const t = wrap(time), b = beatAt(t), out = 1 - ease(t, total - 0.7, total - 0.05);
      labels = [];
      stations.forEach((s, i) => { const u = t - starts[i]; s.g.visible = u > 0 && out > 0.01; floor[i].visible = s.g.visible; if (!s.g.visible) return; const k = ease(u, 0, 0.45) * out; floor[i].scale.set(Math.max(0.01, k), 1, Math.max(0.01, k)); s.run(Math.min(u, D[i]), time); s.g.scale.setScalar(Math.max(0.01, out));
        // The launch gate stands in front of step 8, so it steps aside until the last scene.
        if (i === 6) grow(s.g, (1 - window_(t, starts[7] + 0.1, starts[8] + 0.5, 0.5)) * out); });
      const built = (i: number) => starts[i + 1] - 0.75;
      floors.forEach((f, i) => { const k = pop(t, built(i) + 0.5) * out; f.visible = k > 0.01; f.scale.setScalar(Math.max(0.01, k)); f.position.y = TOP + 0.32 + i * FH + (1 - ease(t, built(i) + 0.5, built(i) + 1)) * 1.5; });
      const done = t - starts[8];
      pipes.forEach((p, i) => { const on = t > built(i); paint(p.m, on ? GO : "#8fb0b4", on ? 0.15 : 0); const k = b === 8 ? (done * 0.8 + i * 0.13) % 1 : clamp((t - built(i)) / 0.6); p.dot.visible = (b === 8 ? out > 0.5 : k > 0 && k < 1); p.dot.position.lerpVectors(p.a, p.b, k).y += 0.1; });
      users.forEach((p, i) => { grow(p, pop(done, 1 + i * 0.12) * out); p.position.y = TOP + Math.abs(Math.sin(time * 3 + i)) * 0.07; });
      const top = TOP + 0.3 + 8 * FH + 1.1, fly = ease(t, 4.6, 5.6), hit = ease(done, 1.6, 2.1);
      const from = V(CELLS[0].x + 1.6, TOP + 1.05, CELLS[0].z + 2); grow(aim, (t < starts[8] ? pop(t, 3.6) * (1 - ease(t, 5.3, 5.7)) : pop(done, 1.1) * lerp(1.2, 1.7, hit)) * out); aim.position.lerpVectors(from, V(0, t < starts[8] ? 1 : top, 0), fly).y += Math.sin(fly * Math.PI) * 2; aim.rotation.y = 0.52; paint(aimM, hit > 0.5 ? GO : WARM, hit * 0.3);
      labels.push({ id: "aim", at: from.clone().setY(TOP + 2.5), text: "Success metric agreed", show: window_(t, 3.95, 4.7), tone: "solid" }, { id: "met", at: V(0, top + 1.6, 0), text: "Success metric met", show: window_(done, 1.8, 5.9), tone: "go" }, { id: "use", at: V(4.4, 0.2, 4.4), text: "In daily use", show: window_(done, 2.6, 5.9), tone: "solid" });
      const w = ease(t, starts[b] - 0.01, starts[b] + 1), a = stand[b ? b - 1 : 0], c = stand[b]; dots.position.lerpVectors(a, c, b ? w : 1).y += Math.abs(Math.sin(w * Math.PI * 5)) * 0.07; dots.rotation.y = time * 0.6;
      const level = lerp(0.1, 1.65, clamp(t / starts[8])); pts.forEach((p, i) => dots.setColorAt(i, cNow.lerpColors(cInk, cHot, b === 8 ? 0 : clamp(1.6 - Math.abs(p[1] - level) / 0.07)))); dots.instanceColor!.needsUpdate = true;
      return labels;
    },
  };
}
