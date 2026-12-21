import type { MannequinMesh } from "@/types/mannequin";

/**
 * The body model's nipple is finely meshed, and padding the chest as a tape lies squeezes those points into a knot a couple of mm
 * across, whose tiny triangles shade as a sharp point though the skin there is smooth. Knot points have a neighbour within `KNOT` (m).
 * Every point within `REACH` (m) of a knot takes the mean of the normals within `SPREAD` (m) of it, knot points left out, blended
 * fully in within `FULL` (m).
 */
const KNOT = 0.002;
const REACH = 0.03;
const FULL = 0.018;
const SPREAD = 0.015;
/** Knots are looked for this far (m) above and below the bust line, at the front. */
const BAND = 0.06;

type Points = Pick<MannequinMesh, "index" | "region" | "regions" | "landmarks"> & { position: ArrayLike<number> };

/**
 * Evens out a display mannequin's shading at the bust (its `normals`, as three.js computed them), so that nothing reads as a nipple,
 * as on a shop mannequin. Only the light changes: the skin, drawn and draped on, stays where it is.
 */
export function evenBustShading({ position, index, region, regions, landmarks }: Points, normals: Float32Array): void {
  const count = region.length;
  const isFront = (v: number) => regions[region[v]] === "torso" && position[v * 3 + 2] > 0 && Math.abs(position[v * 3 + 1] - landmarks.bustY) < BAND + REACH;
  const distance = (a: number, b: number) => Math.hypot(position[a * 3] - position[b * 3], position[a * 3 + 1] - position[b * 3 + 1], position[a * 3 + 2] - position[b * 3 + 2]);
  const isKnot = new Uint8Array(count);
  for (let t = 0; t < index.length; t += 3) {
    for (let k = 0; k < 3; k++) {
      const a = index[t + k], b = index[t + ((k + 1) % 3)];
      if (a < count && b < count && isFront(a) && isFront(b) && distance(a, b) < KNOT && Math.abs(position[a * 3 + 1] - landmarks.bustY) < BAND) isKnot[a] = isKnot[b] = 1;
    }
  }
  const front: number[] = [], knots: number[] = [];
  for (let v = 0; v < count; v++) if (isFront(v)) (isKnot[v] ? knots : front).push(v);
  if (!knots.length) return;
  const evened = new Map<number, [number, number, number]>();
  for (const v of [...front, ...knots]) {
    const t = Math.min(1, Math.max(0, (REACH - Math.min(...knots.map((knot) => distance(v, knot)))) / (REACH - FULL)));
    if (t === 0) continue;
    const mean = [0, 0, 0];
    for (const n of front) if (distance(v, n) < SPREAD) for (let axis = 0; axis < 3; axis++) mean[axis] += normals[n * 3 + axis];
    const length = Math.hypot(...mean), share = t * t * (3 - 2 * t);
    if (length === 0) continue;
    const blended = [0, 1, 2].map((axis) => normals[v * 3 + axis] + (mean[axis] / length - normals[v * 3 + axis]) * share);
    const size = Math.hypot(...blended);
    evened.set(v, [blended[0] / size, blended[1] / size, blended[2] / size]);
  }
  for (const [v, normal] of evened) normals.set(normal, v * 3);
}
