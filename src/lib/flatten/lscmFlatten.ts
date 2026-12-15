import type { SurfacePatch } from "@/types/flatten";
import { conjugateGradient } from "./conjugateGradient";
import { SparseMatrix } from "./SparseMatrix";
import { triangleFrames } from "./triangleFrames";

/** The point farthest (3D) from point `from`. */
function farthest(positions: Float64Array, from: number): number {
  let best = from, distance = -1;
  for (let i = 0; i < positions.length / 3; i++) {
    const d = Math.hypot(positions[i * 3] - positions[from * 3], positions[i * 3 + 1] - positions[from * 3 + 1], positions[i * 3 + 2] - positions[from * 3 + 2]);
    if (d > distance) [best, distance] = [i, d];
  }
  return best;
}

/**
 * Least squares conformal map (Lévy, Petitjean, Ray & Maillot 2002): the flat layout (x y per point) that keeps every
 * triangle's angles as well as possible, with the two points farthest apart pinned their 3D distance apart. Angles are kept,
 * sizes are not: ARAP (`arapFlatten`) starts from it to keep lengths.
 */
export function lscmFlatten(patch: SurfacePatch): Float64Array {
  const { positions, triangles } = patch;
  const count = positions.length / 3;
  const first = farthest(positions, farthest(positions, 0)), second = farthest(positions, first);
  const span = Math.hypot(positions[second * 3] - positions[first * 3], positions[second * 3 + 1] - positions[first * 3 + 1], positions[second * 3 + 2] - positions[first * 3 + 2]);
  const pinned = new Map<number, number>([[first * 2, 0], [first * 2 + 1, 0], [second * 2, span], [second * 2 + 1, 0]]);
  const frames = triangleFrames(patch);
  const right = new Float64Array(count * 2);
  const entries: [number, number, number][] = [];
  const add = (row: number, column: number, value: number) => {
    if (pinned.has(row)) return;
    const fixed = pinned.get(column);
    if (fixed !== undefined) right[row] -= value * fixed;
    else entries.push([row, column, value]);
  };
  for (let t = 0; t < triangles.length / 3; t++) {
    const f = frames.subarray(t * 6, t * 6 + 6);
    const area2 = Math.abs(f[2] * f[5] - f[4] * f[3]);
    if (area2 < 1e-18) continue;
    const scale = 1 / Math.sqrt(area2);
    // Two rows of the real system per triangle: the real and imaginary parts of Σ W_j (u_j + i v_j) = 0.
    const rows: [number, number][][] = [[], []];
    for (let j = 0; j < 3; j++) {
      const wr = (f[((j + 2) % 3) * 2] - f[((j + 1) % 3) * 2]) * scale, wi = (f[((j + 2) % 3) * 2 + 1] - f[((j + 1) % 3) * 2 + 1]) * scale;
      const point = triangles[t * 3 + j];
      rows[0].push([point * 2, wr], [point * 2 + 1, -wi]);
      rows[1].push([point * 2, wi], [point * 2 + 1, wr]);
    }
    for (const row of rows) for (const [r, a] of row) for (const [c, b] of row) add(r, c, a * b);
  }
  for (const [variable, value] of pinned) {
    entries.push([variable, variable, 1]);
    right[variable] = value;
  }
  return conjugateGradient(new SparseMatrix(count * 2, entries), right, undefined, 1e-12, 20000);
}
