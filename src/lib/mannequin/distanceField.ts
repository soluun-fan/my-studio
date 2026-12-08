import type { DistanceField, Surface } from "@/types/mannequin";
import { distanceToTriangle } from "./distanceToTriangle";
import { insideCells } from "./insideCells";

/** Grid spacing (m). Between grid points the distance is blended, which is right to a fraction of a millimetre on a body. */
const CELL = 0.01;
/** Cells round the surface whose distance is measured directly, on both sides. */
const BAND = 2;

/**
 * The signed distance to a closed surface, on a grid over the part of it between `lowY` and `highY`. Near the surface
 * the nearest triangle is measured; deeper inside, each cell tries its neighbours' nearest triangles (Bridson's level set
 * from a mesh), so that a point however deep knows the shortest way out.
 */
export function distanceField({ positions: p, triangles }: Surface, lowY: number, highY: number): DistanceField {
  const low = [Infinity, lowY, Infinity], high = [-Infinity, highY, -Infinity];
  const used: number[] = [];
  for (let t = 0; t < triangles.length; t += 3) {
    const ys = [0, 1, 2].map((k) => p[triangles[t + k] * 3 + 1]);
    if (Math.max(...ys) < lowY || Math.min(...ys) > highY) continue;
    used.push(t);
    for (let k = 0; k < 3; k++) for (const axis of [0, 2]) {
      low[axis] = Math.min(low[axis], p[triangles[t + k] * 3 + axis]);
      high[axis] = Math.max(high[axis], p[triangles[t + k] * 3 + axis]);
    }
  }
  const origin = low.map((value) => value - (BAND + 1) * CELL) as DistanceField["origin"];
  const size = high.map((value, axis) => Math.ceil((value - origin[axis]) / CELL) + BAND + 2) as DistanceField["size"];
  const [nx, ny, nz] = size;
  const squared = new Float32Array(nx * ny * nz).fill(Infinity);
  const nearest = new Int32Array(squared.length).fill(-1);
  const measure = (cell: number, t: number, i: number, j: number, k: number) => {
    const d = Math.fround(distanceToTriangle(p, triangles[t] * 3, triangles[t + 1] * 3, triangles[t + 2] * 3, origin[0] + i * CELL, origin[1] + j * CELL, origin[2] + k * CELL));
    if (d < squared[cell]) { squared[cell] = d; nearest[cell] = t; return true; }
    return false;
  };
  for (const t of used) {
    const [from, to] = [Math.min, Math.max].map((pick, isHigh) => [0, 1, 2].map((axis) => {
      const value = pick(p[triangles[t] * 3 + axis], p[triangles[t + 1] * 3 + axis], p[triangles[t + 2] * 3 + axis]);
      const cell = Math.floor((value - origin[axis]) / CELL) + (isHigh ? BAND + 1 : -BAND);
      return Math.min(size[axis] - 1, Math.max(0, cell));
    }));
    for (let k = from[2]; k <= to[2]; k++) for (let j = from[1]; j <= to[1]; j++) for (let i = from[0]; i <= to[0]; i++) measure(i + nx * (j + ny * k), t, i, j, k);
  }

  const inside = insideCells(p, triangles, used, origin, size, CELL);
  let front: number[] = [];
  for (let cell = 0; cell < squared.length; cell++) if (inside[cell] && nearest[cell] >= 0) front.push(cell);
  const steps = [1, -1, nx, -nx, nx * ny, -nx * ny];
  while (front.length) {
    const next: number[] = [];
    for (const cell of front) {
      for (const step of steps) {
        const other = cell + step;
        if (!inside[other]) continue;
        if (measure(other, nearest[cell], other % nx, Math.floor(other / nx) % ny, Math.floor(other / (nx * ny)))) next.push(other);
      }
    }
    front = next;
  }
  const values = new Float32Array(squared.length);
  for (let cell = 0; cell < values.length; cell++) values[cell] = (inside[cell] ? -1 : 1) * Math.min(1, Math.sqrt(squared[cell]));
  return { origin, size, cell: CELL, values };
}
