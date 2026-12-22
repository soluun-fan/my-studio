import type { DrapedGarment } from "@/types/drape";
import type { SewPath } from "@/types/sewAlong";
import { smoothStep } from "./smoothStep";

/** How far (m) the cloth stands open at its widest, and how far (m) from the shoulder and sleeve folds it gets there. */
const WIDEST = 0.085, REACH = 0.5;

/**
 * How far each point of a part stands open before the sides are sewn (+ forward on a front piece, − back on a back piece): the
 * deel is cut in one over the shoulders and along the top of the sleeves, so it opens like a book from those folds, more the
 * farther a point lies from them. `folds`: the fold seams' points.
 */
export function sewHingeOpen(garment: DrapedGarment, part: number, folds: SewPath[], sign: 1 | -1): Float32Array {
  const hinge = folds.flat().map(([p, v]) => garment.parts[p].position.slice(v * 3, v * 3 + 3));
  const dense: number[][] = [];
  for (let k = 0; k < hinge.length; k++) {
    dense.push(hinge[k]);
    const next = hinge[k + 1];
    if (next && Math.hypot(next[0] - hinge[k][0], next[1] - hinge[k][1], next[2] - hinge[k][2]) < 0.08) {
      for (let j = 1; j < 4; j++) dense.push(hinge[k].map((c, axis) => c + ((next[axis] - c) * j) / 4));
    }
  }
  const position = garment.parts[part].position, open = new Float32Array(position.length / 3);
  for (let v = 0; v < open.length; v++) {
    let near = Infinity;
    for (const h of dense) near = Math.min(near, Math.hypot(position[v * 3] - h[0], position[v * 3 + 1] - h[1], position[v * 3 + 2] - h[2]));
    open[v] = sign * WIDEST * smoothStep(near / REACH);
  }
  return open;
}
