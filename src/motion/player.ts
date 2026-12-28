import * as THREE from "three";
import { clamp, lerp, type SceneDef } from "./kit";

export type Player = { play: () => void; pause: () => void; seek: (t: number) => void; dispose: () => void };

export function createPlayer(canvas: HTMLCanvasElement, layer: HTMLElement, def: SceneDef, opts: { shadow: string; total: number; focusX?: number; focusY?: number; onTime?: (t: number) => void; start?: number; force?: boolean; onTooSlow?: () => void }): Player {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance", failIfMajorPerformanceCaveat: !opts.force });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene();
  scene.add(def.root, new THREE.HemisphereLight("#ffffff", "#8fa8ad", 1.55));
  const sun = new THREE.DirectionalLight("#ffffff", 1.75);
  sun.position.set(def.from[0] * 0.15 - 3, 15, 7); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  const reach = def.reach ?? 15;
  Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach * 0.87, bottom: -reach * 0.87, near: 1 - (reach - 15), far: 40 + (reach - 15) });
  scene.add(sun);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ color: opts.shadow, opacity: 0.34 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);

  let w = 1, h = 1, t = opts.start ?? 0, last = 0, raf = 0, running = false, dead = false;
  let cap = 2, frames = 0, spent = 0;
  let px = 0, py = 0, sx = 0, sy = 0;
  const view = { ...def.wide(t) }; let fresh = true;
  const els = new Map<string, HTMLSpanElement>();
  const v = new THREE.Vector3();

  const resize = () => {
    w = canvas.clientWidth || 1; h = canvas.clientHeight || 1;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap)); renderer.setSize(w, h, false); fresh = true;
  };
  const draw = (dt: number) => {
    const labels = def.update(t);
    const narrow = w < 720, goal = narrow ? def.close(t) : def.wide(t), k = fresh ? 1 : 1 - Math.exp(-dt * 2.4);
    for (const key of ["x", "y", "z", "w", "h"] as const) view[key] = lerp(view[key], goal[key], k);
    fresh = false;
    sx += (px - sx) * Math.min(1, dt * 3); sy += (py - sy) * Math.min(1, dt * 3);
    const [fx, fy, fz] = (narrow && def.fromNarrow) || def.from, a = Math.atan2(fz, fx) + sx * 0.09 + Math.sin(t * 0.22) * 0.025, r = Math.hypot(fx, fz);
    cam.position.set(view.x + Math.cos(a) * r, view.y + fy + sy * 1.1, view.z + Math.sin(a) * r).multiplyScalar(1);
    cam.lookAt(view.x, view.y, view.z);
    const half = Math.max(view.h / 2, (view.w / 2) * (h / w)), hw = (half * w) / h;
    const ox = narrow ? 0 : (opts.focusX ?? 0) * hw, oy = narrow ? 0 : (opts.focusY ?? 0) * half;
    cam.left = -hw - ox; cam.right = hw - ox; cam.top = half - oy; cam.bottom = -half - oy; cam.updateProjectionMatrix();
    renderer.render(scene, cam);

    const used = new Set<string>();
    const taken: { x: number; y: number; w: number }[] = [];
    // Call-outs first; a plain name steps aside when one lands on it.
    for (const l of [...labels].sort((a, b) => Number((a.tone ?? "plain") === "plain") - Number((b.tone ?? "plain") === "plain"))) {
      const id = `${l.id}:${l.tone ?? "plain"}`; let el = els.get(id);
      if (l.show <= 0.01) { if (el && !used.has(id)) el.style.opacity = "0"; continue; }
      if (!el) { el = document.createElement("span"); el.className = `mg-tag mg-${l.tone ?? "plain"}`; layer.appendChild(el); els.set(id, el); }
      used.add(id); if (el.textContent !== l.text) el.textContent = l.text ?? "";
      v.copy(l.at).project(cam);
      const half_ = el.offsetWidth / 2 + 8, x = clamp(((v.x + 1) / 2) * w, half_, w - half_), inside = Math.abs(v.x) < 1.04 && Math.abs(v.y) < 1.04;
      const y = ((1 - v.y) / 2) * h, hit = (l.tone ?? "plain") === "plain" && taken.some((o) => Math.abs(o.x - x) < o.w + half_ - 6 && Math.abs(o.y - y) < 32);
      if (inside && !hit) taken.push({ x, y, w: half_ });
      el.style.opacity = String(inside && !hit ? clamp(l.show) : 0);
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
    }
    for (const [id, el] of els) if (!used.has(id)) el.style.opacity = "0";
    opts.onTime?.(((t % opts.total) + opts.total) % opts.total);
  };
  const loop = (now: number) => { if (!running) return; const real = now - last, dt = Math.min(0.05, real / 1000); last = now;
    // Slow device: draw fewer pixels first, then give up on motion and hold a still frame.
    if (real < 500 && ++frames > 10) spent += real;
    if (frames === 50) {
      const avg = spent / 40; frames = spent = 0;
      if (avg > 34 && cap > 1) { cap = 1; sun.shadow.mapSize.set(1024, 1024); sun.shadow.map?.dispose(); sun.shadow.map = null; resize(); }
      else if (avg > 90) { running = false; opts.onTooSlow?.(); return; }
    }
    t += dt; draw(dt); raf = requestAnimationFrame(loop); };
  const ro = new ResizeObserver(() => { if (dead) return; resize(); draw(0); });
  resize(); ro.observe(canvas);
  const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; const b = canvas.getBoundingClientRect(); px = ((e.clientX - b.left) / b.width) * 2 - 1; py = ((e.clientY - b.top) / b.height) * 2 - 1; };
  window.addEventListener("pointermove", move, { passive: true });

  return {
    play() { if (running || dead) return; running = true; last = performance.now(); raf = requestAnimationFrame(loop); },
    pause() { running = false; cancelAnimationFrame(raf); },
    seek(n) { t = n; if (!running) { fresh = true; draw(0); } },
    dispose() {
      dead = true; running = false; cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener("pointermove", move);
      scene.traverse((o) => { if (o instanceof THREE.Mesh || o instanceof THREE.LineSegments) { o.geometry.dispose(); (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose()); } });
      renderer.dispose(); els.forEach((e) => e.remove());
    },
  };
}
