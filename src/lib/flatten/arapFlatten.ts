import type { SurfacePatch } from "@/types/flatten";
import { conjugateGradient } from "./conjugateGradient";
import { SparseMatrix } from "./SparseMatrix";
import { triangleFrames } from "./triangleFrames";

/** cot of the angle at corner `at` of a flat triangle (six numbers), clamped so a sliver cannot blow the system up. */
function cotangent(f: Float64Array, at: number): number {
  const p = at * 2, q = ((at + 1) % 3) * 2, r = ((at + 2) % 3) * 2;
  const ax = f[q] - f[p], ay = f[q + 1] - f[p + 1], bx = f[r] - f[p], by = f[r + 1] - f[p + 1];
  const cross = Math.abs(ax * by - ay * bx);
  return Math.max(-1e3, Math.min(1e3, (ax * bx + ay * by) / Math.max(cross, 1e-18)));
}

/**
 * As-rigid-as-possible flattening (Liu, Zhang, Xu, Gotsman & Gortler 2008), from a starting layout (`lscmFlatten`): each round
 * finds the rotation that best carries every 3D triangle (flat in its own plane) onto its flat place (local step), then the
 * layout closest to all those rotated triangles together, edges weighted by cotangents (global step, one point held). The
 * result keeps lengths where the surface allows and spreads the stretch where it does not.
 */
export function arapFlatten(patch: SurfacePatch, start: Float64Array, rounds = 40): Float64Array {
  const { triangles } = patch;
  const count = start.length / 2, triangleCount = triangles.length / 3;
  const frames = triangleFrames(patch);
  // Half-edge weights: the edge from corner j to j+1 is weighted by cot of the angle at j+2, halved.
  const weights = new Float64Array(triangleCount * 3);
  const entries: [number, number, number][] = [[0, 0, 1]];
  // Point 0 is held where it is: its links to the others move to the right-hand side.
  const toHeld = new Float64Array(count);
  for (let t = 0; t < triangleCount; t++) {
    const f = frames.subarray(t * 6, t * 6 + 6);
    for (let j = 0; j < 3; j++) {
      const w = cotangent(f, (j + 2) % 3) / 2;
      weights[t * 3 + j] = w;
      const a = triangles[t * 3 + j], b = triangles[t * 3 + (j + 1) % 3];
      for (const [row, column, value] of [[a, a, w], [b, b, w], [a, b, -w], [b, a, -w]] as [number, number, number][]) {
        if (row === 0) continue;
        if (column === 0) toHeld[row] -= value;
        else entries.push([row, column, value]);
      }
    }
  }
  const laplacian = new SparseMatrix(count, entries);
  let layout = Float64Array.from(start);
  const rotations = new Float64Array(triangleCount * 2);
  for (let round = 0; round < rounds; round++) {
    for (let t = 0; t < triangleCount; t++) {
      let s00 = 0, s01 = 0, s10 = 0, s11 = 0;
      for (let j = 0; j < 3; j++) {
        const w = weights[t * 3 + j], a = triangles[t * 3 + j], b = triangles[t * 3 + (j + 1) % 3];
        const ux = layout[a * 2] - layout[b * 2], uy = layout[a * 2 + 1] - layout[b * 2 + 1];
        const xx = frames[t * 6 + j * 2] - frames[t * 6 + ((j + 1) % 3) * 2], xy = frames[t * 6 + j * 2 + 1] - frames[t * 6 + ((j + 1) % 3) * 2 + 1];
        s00 += w * ux * xx; s01 += w * ux * xy; s10 += w * uy * xx; s11 += w * uy * xy;
      }
      const angle = Math.atan2(s10 - s01, s00 + s11);
      rotations.set([Math.cos(angle), Math.sin(angle)], t * 2);
    }
    const right = (axis: 0 | 1) => {
      const out = new Float64Array(count);
      for (let t = 0; t < triangleCount; t++) {
        const cos = rotations[t * 2], sin = rotations[t * 2 + 1];
        for (let j = 0; j < 3; j++) {
          const w = weights[t * 3 + j], a = triangles[t * 3 + j], b = triangles[t * 3 + (j + 1) % 3];
          const xx = frames[t * 6 + j * 2] - frames[t * 6 + ((j + 1) % 3) * 2], xy = frames[t * 6 + j * 2 + 1] - frames[t * 6 + ((j + 1) % 3) * 2 + 1];
          const value = w * (axis === 0 ? cos * xx - sin * xy : sin * xx + cos * xy);
          out[a] += value;
          out[b] -= value;
        }
      }
      for (let i = 1; i < count; i++) out[i] += toHeld[i] * layout[axis];
      out[0] = layout[axis];
      return out;
    };
    const along = (axis: 0 | 1) => Float64Array.from({ length: count }, (_, i) => layout[i * 2 + axis]);
    const xs = conjugateGradient(laplacian, right(0), along(0), 1e-10), ys = conjugateGradient(laplacian, right(1), along(1), 1e-10);
    layout = Float64Array.from({ length: count * 2 }, (_, k) => (k % 2 === 0 ? xs[k / 2] : ys[(k - 1) / 2]));
  }
  return layout;
}
