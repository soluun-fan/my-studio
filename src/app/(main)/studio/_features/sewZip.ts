import type { DrapedGarment } from "@/types/drape";
import type { SewPath } from "@/types/sewAlong";
import { sewPathPoints } from "./sewPathPoints";

/** Points added between two path points, so a point of the cloth finds its place on the seam, not on a sample beside it. */
const BETWEEN = 6;

/**
 * Where each point of a part lies along a step's seams (0–1): the place on the nearest of the paths, so the cloth closes in
 * behind the needle as it goes. `final`: the part's finished positions.
 */
export function sewZip(garment: DrapedGarment, paths: SewPath[], final: ArrayLike<number>): Float32Array {
  const dense: number[] = [], along: number[] = [];
  for (const path of paths) {
    const line = sewPathPoints(garment, path);
    for (let k = 0; k + 1 < path.length; k++) {
      for (let j = 0; j < BETWEEN; j++) {
        const f = j / BETWEEN;
        for (let axis = 0; axis < 3; axis++) dense.push(line.points[k * 3 + axis] * (1 - f) + line.points[k * 3 + 3 + axis] * f);
        along.push(line.along[k] * (1 - f) + line.along[k + 1] * f);
      }
    }
    for (let axis = 0; axis < 3; axis++) dense.push(line.points[(path.length - 1) * 3 + axis]);
    along.push(1);
  }
  const zip = new Float32Array(final.length / 3);
  for (let v = 0; v < zip.length; v++) {
    let best = Infinity;
    for (let p = 0; p < along.length; p++) {
      const d = (final[v * 3] - dense[p * 3]) ** 2 + (final[v * 3 + 1] - dense[p * 3 + 1]) ** 2 + (final[v * 3 + 2] - dense[p * 3 + 2]) ** 2;
      if (d < best) { best = d; zip[v] = along[p]; }
    }
  }
  return zip;
}
