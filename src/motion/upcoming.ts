import * as THREE from "three";
import { box, ease, mat, pop, put, type SceneDef } from "./kit";

// Next build: blocks assembling into something, over and over.
export const starts = [0];
export const total = 9;
export function build(): SceneDef {
  const root = new THREE.Group();
  const white = mat("#f4f7f6"), warm = mat("#ffa37b"), line = new THREE.LineBasicMaterial({ color: "#7fa1a8" });
  const cells: { g: THREE.Object3D; at: THREE.Vector3; when: number }[] = [];
  let n = 0;
  for (let y = 0; y < 3; y++) for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) {
    if (y === 2 && (x !== 0 || z === 1)) continue;
    if (y === 1 && x === 1 && z === 1) continue;
    const at = new THREE.Vector3(x * 1.7, 0.85 + y * 1.7, z * 1.7);
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.55, 1.55, 1.55)), line); e.position.copy(at); root.add(e);
    const g = put(box(1.5, 1.5, 1.5, (x + z + y) % 4 === 0 ? warm : white, 0.16), at.x, at.y, at.z); root.add(g);
    cells.push({ g, at, when: 0.4 + (n++) * 0.24 });
  }
  const view = { x: 0, y: 2, z: 0, w: 9, h: 8.6 };
  return { root, from: [10, 8, 10], wide: () => view, close: () => view, update(time) {
    const t = time % total, out = 1 - ease(t, total - 1.2, total - 0.3);
    cells.forEach(({ g, at, when }) => { const k = pop(t, when, 0.6) * out; g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k)); g.position.y = at.y + (1 - ease(t, when, when + 0.6)) * 3; });
    return [];
  } };
}
