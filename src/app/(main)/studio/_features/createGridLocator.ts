import { Vector3 } from "three";
import type { PieceGrid } from "@/types/garment3d";

const CELL = 0.01;
type Triangle = { uv: number[]; wrapped: Vector3[]; flat: Vector3[] };

/**
 * Looks up where a point of a pattern piece (its texture coordinates, m) sits on the arranged garment grids: the
 * sewn position around the body and the flat position in the exploded view, interpolated inside the grid triangle
 * that holds it (the nearest one, clamped, for points on the very edge).
 */
export function createGridLocator(grids: PieceGrid[]) {
  const buckets = new Map<string, Triangle[]>();
  const keyOf = (u: number, v: number) => `${Math.floor(u / CELL)},${Math.floor(v / CELL)}`;
  for (const grid of grids) {
    for (let r = 0; r + 1 < grid.uv.length; r++) {
      for (let c = 0; c + 1 < grid.uv[r].length; c++) {
        for (const corners of [[[r, c], [r, c + 1], [r + 1, c]], [[r + 1, c], [r, c + 1], [r + 1, c + 1]]]) {
          const triangle: Triangle = {
            uv: corners.flatMap(([i, j]) => grid.uv[i][j]),
            wrapped: corners.map(([i, j]) => grid.wrapped[i][j]),
            flat: corners.map(([i, j]) => grid.flat[i][j]),
          };
          const us = [triangle.uv[0], triangle.uv[2], triangle.uv[4]], vs = [triangle.uv[1], triangle.uv[3], triangle.uv[5]];
          for (let x = Math.floor(Math.min(...us) / CELL); x <= Math.floor(Math.max(...us) / CELL); x++) {
            for (let y = Math.floor(Math.min(...vs) / CELL); y <= Math.floor(Math.max(...vs) / CELL); y++) {
              const key = `${x},${y}`;
              const bucket = buckets.get(key);
              if (bucket) bucket.push(triangle); else buckets.set(key, [triangle]);
            }
          }
        }
      }
    }
  }
  const barycentric = ({ uv }: Triangle, u: number, v: number) => {
    const d = (uv[3] - uv[5]) * (uv[0] - uv[4]) + (uv[4] - uv[2]) * (uv[1] - uv[5]);
    if (Math.abs(d) < 1e-14) return [-1, -1, -1];
    const a = ((uv[3] - uv[5]) * (u - uv[4]) + (uv[4] - uv[2]) * (v - uv[5])) / d;
    const b = ((uv[5] - uv[1]) * (u - uv[4]) + (uv[0] - uv[4]) * (v - uv[5])) / d;
    return [a, b, 1 - a - b];
  };
  return (u: number, v: number): { wrapped: Vector3; flat: Vector3 } => {
    let best: Triangle | null = null;
    let bestWeights = [0, 0, 0];
    let bestScore = -Infinity;
    const [cx, cy] = keyOf(u, v).split(",").map(Number);
    for (let reach = 1; reach <= 6 && bestScore < -1e-9; reach += reach < 3 ? 1 : 3) {
      for (let x = cx - reach; x <= cx + reach; x++) {
        for (let y = cy - reach; y <= cy + reach; y++) {
          for (const triangle of buckets.get(`${x},${y}`) ?? []) {
            const weights = barycentric(triangle, u, v);
            const score = Math.min(...weights);
            if (score > bestScore) { bestScore = score; best = triangle; bestWeights = weights; }
          }
        }
      }
    }
    if (!best) return { wrapped: new Vector3(), flat: new Vector3() };
    const clamped = bestWeights.map((weight) => Math.max(0, weight));
    const sum = clamped.reduce((total, weight) => total + weight, 0) || 1;
    const mix = (points: Vector3[]) => points.reduce((acc, point, k) => acc.addScaledVector(point, clamped[k] / sum), new Vector3());
    return { wrapped: mix(best.wrapped), flat: mix(best.flat) };
  };
}
