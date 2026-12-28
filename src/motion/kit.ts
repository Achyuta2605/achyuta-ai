import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/*
 * Small kit shared by the project scenes. Every scene is a pure function of time:
 * update(t) sets everything from t alone, so any moment can be drawn on its own
 * (posters, reduced motion, jumping to a beat).
 */
export type Label = { id: string; at: THREE.Vector3; text?: string; show: number; tone?: "plain" | "go" | "stop" | "wait" | "solid" };
export type View = { x: number; y: number; z: number; w: number; h: number };
export type SceneDef = {
  root: THREE.Group;
  /** Direction the camera looks from, on wide and narrow screens. */
  from: [number, number, number];
  fromNarrow?: [number, number, number];
  /** Half-width of the area that casts shadows. */
  reach?: number;
  update: (t: number) => Label[];
  /** Framing on wide and on narrow screens. */
  wide: (t: number) => View;
  close: (t: number) => View;
};

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** 0 before a, 1 after b, eased between. */
export const ease = (t: number, a: number, b: number) => { const k = clamp((t - a) / (b - a)); return k * k * k * (k * (k * 6 - 15) + 10); };
/** Fades in at a, out at b. */
export const window_ = (t: number, a: number, b: number, f = 0.25) => clamp((t - a) / f) * clamp((b - t) / f);
/** Settles with a small overshoot. */
export const pop = (t: number, a: number, d = 0.55) => { const k = clamp((t - a) / d); return k === 0 ? 0 : k === 1 ? 1 : 1 + 2.1 * Math.pow(k - 1, 3) + 1.1 * Math.pow(k - 1, 2); };

export const mat = (color: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0.02, ...o });
export const glow = (color: string, k = 0.9) => new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(0.35), emissive: color, emissiveIntensity: k * 0.75, roughness: 0.5 });

export function box(w: number, h: number, d: number, m: THREE.Material, r = 0.12) {
  const s = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m);
  s.castShadow = s.receiveShadow = true;
  return s;
}
export function mesh(g: THREE.BufferGeometry, m: THREE.Material, shadow = true) {
  const s = new THREE.Mesh(g, m);
  s.castShadow = s.receiveShadow = shadow;
  return s;
}
export const rail = (curve: THREE.Curve<THREE.Vector3>, m: THREE.Material, r = 0.05, seg = 60) => mesh(new THREE.TubeGeometry(curve, seg, r, 10), m);
export const put = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number) => { o.position.set(x, y, z); return o; };
