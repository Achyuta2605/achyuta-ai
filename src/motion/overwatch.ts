import * as THREE from "three";
import { box, clamp, ease, glow, lerp, mat, mesh, pop, put, rail, window_, type Label, type SceneDef } from "./kit";

// AgentOverwatch: every call from the agent passes a gateway on its way to a tool.
const D = [4.6, 4.8, 6.2, 5.6, 6.0];
export const starts = D.map((_, i) => D.slice(0, i).reduce((a, b) => a + b, 0));
export const total = D.reduce((a, b) => a + b, 0);

const GO = "#5ee6a4", STOP = "#ff4b33", WAIT = "#ffc24a", BASE = "#f4f7f6", DIM = "#c9d6d6", INK = "#0b2027";
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const Y = 0.62;

export function build(): SceneDef {
  const root = new THREE.Group();
  const white = mat(BASE), dim = mat(DIM), ink = mat(INK, { roughness: 0.35 });
  const add = <T extends THREE.Object3D>(o: T, p: THREE.Object3D = root) => { p.add(o); return o; };

  // Agent: a processor with a live core.
  const agent = add(put(new THREE.Group(), -7.2, 0, 0));
  add(put(box(3.1, 0.3, 3.1, white, 0.14), 0, 0.15, 0), agent);
  for (let i = -2; i <= 2; i++) for (const s of [-1, 1]) {
    add(put(box(0.26, 0.12, 0.5, dim, 0.05), i * 0.52, 0.12, s * 1.72), agent);
    add(put(box(0.5, 0.12, 0.26, dim, 0.05), s * 1.72, 0.12, i * 0.52), agent);
  }
  add(put(box(2.1, 0.55, 2.1, white, 0.16), 0, 0.55, 0), agent);
  add(put(box(1.5, 0.1, 1.5, ink, 0.05), 0, 0.86, 0), agent);
  const core = add(put(mesh(new THREE.TorusGeometry(0.42, 0.09, 16, 48), glow("#ffa37b", 1.1)), 0, 0.96, 0), agent);
  core.rotation.x = Math.PI / 2;

  // Gateway: portal, scanning frame and a shutter that drops.
  const gate = add(new THREE.Group());
  add(put(box(1.9, 0.26, 5, white, 0.12), 0, 0.13, 0), gate);
  for (const s of [-1, 1]) add(put(box(1.15, 3.7, 0.85, white, 0.2), 0, 2, s * 1.75), gate);
  add(put(box(1.15, 0.85, 4.35, white, 0.2), 0, 3.9, 0), gate);
  const lampM = glow(GO, 1), scanM = new THREE.MeshBasicMaterial({ color: GO, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false });
  for (const s of [-1, 1]) add(put(box(1.2, 0.12, 2.3, lampM, 0.05), 0, 3.42, s * 0.001), gate).castShadow = false;
  // Shield mark on the lintel, facing the viewer.
  const sh = new THREE.Shape(); sh.moveTo(0, 0.36); sh.lineTo(0.3, 0.24); sh.lineTo(0.3, -0.04); sh.quadraticCurveTo(0.26, -0.3, 0, -0.42); sh.quadraticCurveTo(-0.26, -0.3, -0.3, -0.04); sh.lineTo(-0.3, 0.24);
  const shield = add(put(mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: false }), ink), -0.63, 3.95, 0), gate); shield.rotation.y = -Math.PI / 2;
  const scan = add(put(new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.1), scanM), 0, 1.85, 0), gate); scan.rotation.y = Math.PI / 2;
  const shutterM = mat(STOP, { emissive: STOP, emissiveIntensity: 0.25 });
  const shutter = add(box(0.24, 3, 2.6, shutterM, 0.08), gate);

  // Tools.
  const tools = { web: V(7.4, 0, -4.6), files: V(8, 0, 0), github: V(7.4, 0, 4.6) };
  type Tool = keyof typeof tools;
  const pads = {} as Record<Tool, THREE.Group>;
  for (const k of Object.keys(tools) as Tool[]) { const g = add(new THREE.Group()); g.position.copy(tools[k]); add(put(box(2.7, 0.3, 2.7, white, 0.14), 0, 0.15, 0), g); pads[k] = g; }
  for (let i = 0; i < 4; i++) { const s = add(put(box(1.35, 0.14, 1.75, i === 3 ? white : dim, 0.05), 0.15 + i * 0.05, 0.42 + i * 0.24, 0), pads.files); s.rotation.y = (i - 1.5) * 0.09; }
  for (const z of [-0.45, -0.1, 0.25]) add(put(box(0.75 - (z > 0 ? 0.25 : 0), 0.03, 0.09, ink, 0.01), 0.3, 1.22, z), pads.files).rotation.y = 0.13;
  const globe = add(put(new THREE.Group(), 0, 1.45, 0), pads.web);
  add(mesh(new THREE.SphereGeometry(0.95, 40, 28), white), globe);
  for (const r of [0, Math.PI / 3, -Math.PI / 3]) { const o = add(mesh(new THREE.TorusGeometry(0.96, 0.03, 10, 60), ink, false), globe); o.rotation.y = r; }
  add(mesh(new THREE.TorusGeometry(0.96, 0.03, 10, 60), ink, false), globe).rotation.x = Math.PI / 2;
  const nodes = [V(-0.55, 0.62, 0.65), V(-0.55, 0.62, -0.65), V(0.6, 0.62, -0.2)];
  nodes.forEach((n) => add(put(mesh(new THREE.SphereGeometry(0.27, 28, 20), ink), n.x, n.y, n.z), pads.github));
  add(rail(new THREE.LineCurve3(nodes[0], nodes[1]), ink, 0.07, 2), pads.github);
  add(rail(new THREE.QuadraticBezierCurve3(nodes[0], V(0.5, 0.62, 0.7), nodes[2]), ink, 0.07, 24), pads.github);

  // Tracks: one line in, three lines out.
  const inn = new THREE.LineCurve3(V(-5.4, Y, 0), V(0, Y, 0));
  const out = Object.fromEntries((Object.keys(tools) as Tool[]).map((k) => { const p = tools[k]; return [k, new THREE.CubicBezierCurve3(V(0, Y, 0), V(3.6, Y, 0), V(3.2, Y, p.z), V(p.x - 1.3, Y, p.z))]; })) as Record<Tool, THREE.CubicBezierCurve3>;
  add(rail(inn, dim, 0.06, 4)); Object.values(out).forEach((c) => add(rail(c, dim, 0.06)));
  /** 0 to 1 is agent to gateway, 1 to 2 is gateway to tool. */
  const along = (tool: Tool, s: number) => (s <= 1 ? inn.getPointAt(clamp(s)) : out[tool].getPointAt(clamp(s - 1)));

  // Calls.
  const packets = [0, 1, 2, 3].map(() => { const m = mat("#ffffff", { emissive: "#ffffff", emissiveIntensity: 0.15 }); const g = add(new THREE.Group()); add(box(0.78, 0.78, 0.78, m, 0.18), g); return { g, m }; });
  const tint = (m: THREE.MeshStandardMaterial, c: string) => { m.color.set(c); m.emissive.set(c); m.emissiveIntensity = c === "#ffffff" ? 0.08 : 0.18; };

  // Person who approves: a button beside the gateway.
  const desk = add(put(new THREE.Group(), -1.6, 0, 4.7));
  add(put(box(1.5, 0.5, 1.5, white, 0.14), 0, 0.25, 0), desk);
  const btnM = glow(WAIT, 0.2); const btn = add(put(mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.34, 40), btnM), 0, 0.62, 0), desk);

  // Log: one plate per call.
  const tray = add(put(new THREE.Group(), -3.4, 0, -4.4));
  add(put(box(2.2, 0.18, 1.7, white, 0.08), 0, 0.09, 0), tray);
  const verdicts = [GO, STOP, STOP, GO, GO, GO, GO, STOP];
  const logged = [2.1, starts[1] + 2.2, starts[2] + 4.2, starts[3] + 3.4, starts[4] + 1.35, starts[4] + 2.05, starts[4] + 2.75, starts[4] + 3.5];
  const plates = verdicts.map((c, i) => { const g = add(put(new THREE.Group(), 0, 0.3 + i * 0.2, 0), tray); add(box(1.7, 0.13, 1.2, white, 0.05), g); add(put(box(0.16, 0.15, 1.22, glow(c, 0.5), 0.03), -0.72, 0, 0), g); return g; });

  const camTarget = V(0, 0, 0);

  return {
    root, from: [-6.4, 6.6, 12.5], fromNarrow: [-10, 8.6, 10],
    wide: () => ({ x: 0.3 + camTarget.x * 0.22, y: 1.45, z: camTarget.z * 0.15, w: 21, h: 10 }),
    close: () => ({ x: camTarget.x, y: 2.1, z: camTarget.z, w: 12.6, h: 13.4 }),
    update(time) {
      const t = ((time % total) + total) % total;
      let b = 0; while (b < D.length - 1 && t >= starts[b + 1]) b++;
      const u = t - starts[b];
      const labels: Label[] = [];
      let closed = 0, state = GO, pressed = 0, waiting = 0;
      packets.forEach((p) => { p.g.visible = false; p.g.scale.setScalar(1); p.g.rotation.set(0, 0, 0); });
      const show = (i: number, tool: Tool, s: number, c: string, k = 1) => {
        const p = packets[i], at = along(tool, s);
        p.g.visible = k > 0.01; p.g.position.set(at.x, at.y + 0.42, at.z); p.g.scale.setScalar(Math.max(0.01, k)); tint(p.m, c);
        if (s > 1) { const d = out[tool].getTangentAt(clamp(s - 1)); p.g.rotation.y = -Math.atan2(d.z, d.x); }
        return p.g.position;
      };
      let look = V(-5, 0, 0);
      const born = pop(u, 0.15);
      const tag = (at: THREE.Vector3, text: string, showing: number, tone: Label["tone"] = "solid", lift = 1.05) => labels.push({ id: "call", at: at.clone().add(V(0, lift, 0)), text, show: showing, tone });

      if (b === 0) {
        const s = ease(u, 0.6, 1.9) * 1 + ease(u, 2, 3.6);
        const p = show(0, "files", s, u > 2 ? GO : "#ffffff", born * (1 - ease(u, 3.6, 4)));
        look = p; tag(p, "read_file", window_(u, 0.3, 3.7));
      } else if (b === 1) {
        const s = ease(u, 0.6, 2) * 0.76, hit = u > 2;
        closed = ease(u, 1.75, 2.05) * (1 - ease(u, 4.1, 4.5)); if (hit && u < 4.2) state = STOP;
        const p = show(0, "files", s, hit ? STOP : "#ffffff", born * (1 - ease(u, 3.7, 4.1)));
        if (hit) p.x -= Math.exp(-(u - 2) * 7) * Math.sin((u - 2) * 40) * 0.25;
        look = p; tag(p, "~/.ssh", window_(u, 0.3, 2)); tag(p, "Blocked", window_(u, 2, 3.8), "stop");
      } else if (b === 2) {
        // The request is fine; the page that comes back carries hidden instructions.
        const s = ease(u, 0.5, 1.4) + ease(u, 1.4, 2.4) - ease(u, 2.9, 4) * 0.72, hit = u > 4.05;
        closed = ease(u, 3.8, 4.1) * (1 - ease(u, 5.6, 5.95)); if (hit && u < 5.7) state = STOP;
        const p = show(0, "web", s, hit ? STOP : u > 2.7 ? "#ffffff" : u > 1.45 ? GO : "#ffffff", born * (1 - ease(u, 5.3, 5.7)));
        if (hit) p.x += Math.exp(-(u - 4.05) * 7) * Math.sin((u - 4.05) * 40) * 0.25;
        look = p; tag(p, "open web page", window_(u, 0.3, 2.4)); tag(p, "hidden instructions", window_(u, 2.7, 4.05)); tag(p, "Blocked", window_(u, 4.05, 5.4), "stop");
      } else if (b === 3) {
        const s = ease(u, 0.5, 1.6) * 0.72 + ease(u, 3.1, 3.5) * 0.28 + ease(u, 3.45, 4.7);
        waiting = window_(u, 1.5, 3.1, 0.2); pressed = window_(u, 2.7, 3.2, 0.12); if (waiting > 0.3) state = WAIT;
        const p = show(0, "github", s, u > 3.1 ? GO : waiting > 0 ? WAIT : "#ffffff", born * (1 - ease(u, 4.7, 5.1)));
        look = p; tag(p, "merge pull request", window_(u, 0.3, 1.5)); tag(p, "Needs approval", window_(u, 1.5, 3), "wait"); tag(p, "Approved", window_(u, 3.1, 4.7), "go");
      } else {
        closed = ease(u, 3.2, 3.45) * (1 - ease(u, 5.4, 5.8)); if (u > 3.4 && u < 5.5) state = STOP;
        for (let i = 0; i < 4; i++) {
          const v = u - i * 0.7, last = i === 3;
          const s = last ? ease(v, 0.4, 1.4) * 0.76 : ease(v, 0.4, 1.3) + ease(v, 1.3, 2.3);
          const p = show(i, "web", s, last ? (v > 1.35 ? STOP : "#ffffff") : v > 1.3 ? GO : "#ffffff", pop(v, 0.1, 0.35) * (1 - (last ? ease(u, 5, 5.4) : ease(v, 2.3, 2.6))));
          if (last) { look = p; tag(p, "Same call, 4th time", window_(v, 0.2, 1.4)); tag(p, "Stopped", window_(v, 1.4, 3.1), "stop"); }
        }
      }

      shutter.position.set(b === 2 ? 0.4 : -0.4, lerp(4.95, 1.75, closed), 0); shutter.visible = closed > 0.01; shutter.scale.y = Math.max(0.05, closed);
      shutter.position.y = 3.3 - 1.5 * closed;
      lampM.color.set(state).multiplyScalar(0.35); lampM.emissive.set(state); scanM.color.set(state);
      scan.position.x = Math.sin(time * 2.2) * 0.45; scanM.opacity = 0.26 * (1 - closed);
      btn.position.y = 0.62 - pressed * 0.16; btnM.emissiveIntensity = 0.45 + waiting * (0.3 + 0.22 * Math.sin(time * 9));
      core.scale.setScalar(1 + 0.12 * Math.sin(time * 3.2)); globe.rotation.y = time * 0.35;
      plates.forEach((g, i) => { const k = pop(t, logged[i], 0.4) * (1 - ease(t, total - 0.5, total - 0.05)); g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k)); g.position.y = 0.3 + i * 0.2 + (1 - clamp(k)) * 0.8; });

      camTarget.set(clamp(look.x * 0.75, -4, 3.6), 0, clamp(look.z * 0.6, -3, 3));
      labels.push(
        { id: "agent", at: V(-7.2, 1.75, 0), text: "AI agent", show: 1 },
        { id: "gate", at: V(0, 5.15, -0.4), text: "guardrail gateway", show: 1 },
        { id: "github", at: V(6.9, -0.55, 6.4), text: "GitHub", show: 1 },
        { id: "files", at: V(8, 2.1, 0), text: "Files", show: 1 },
        { id: "web", at: V(7.4, 2.75, -4.6), text: "Web", show: 1 },
      );
      return labels;
    },
  };
}
