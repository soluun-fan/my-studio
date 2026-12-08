import type { DrapeState } from "@/types/drape";
import { cellHash } from "./cellHash";

/** A point already this far through another part of the cloth is left alone: snapping it across would tangle more. */
const DEEPEST = 0.012;
/** How far outside a triangle's edges (barycentric) its contact still holds, so points can't slip between two. */
const EDGE_MARGIN = 0.05;

/**
 * Cloth-on-cloth contact (point against triangle, Bridson et al. 2002 as a position constraint): a point closer than
 * the contact distance to a triangle of another part of the cloth is held that far off it, on the side it was on
 * before this substep. The correction is shared with the triangle's corners by inverse mass, so momentum is kept.
 * Expects the triangles to be hashed already. This keeps a sleeve from passing through the body panel and folds from passing through each other.
 */
export function selfCollide(state: DrapeState) {
  const { positions: p, previous: q, inverseMass: w, contact } = state;
  const { triangles } = state.grain;
  const { ringStart, ringList, distance, cellSize, cellStart, entries, mark, tangled } = contact;
  const mask = cellStart.length - 2;
  for (let v = 0; v < w.length; v++) {
    const wv = w[v];
    if (wv === 0 || tangled[v]) continue;
    const i = v * 3;
    const bucket = cellHash(Math.floor(p[i] / cellSize), Math.floor(p[i + 1] / cellSize), Math.floor(p[i + 2] / cellSize), mask);
    const first = cellStart[bucket], last = cellStart[bucket + 1];
    if (first === last) continue;
    mark[v] = v;
    for (let k = ringStart[v]; k < ringStart[v + 1]; k++) mark[ringList[k]] = v;
    for (let e = first; e < last; e++) {
      const t = entries[e];
      const ia = triangles[t], ib = triangles[t + 1], ic = triangles[t + 2];
      if (mark[ia] === v || mark[ib] === v || mark[ic] === v || tangled[ia] || tangled[ib] || tangled[ic]) continue;
      const a = ia * 3, b = ib * 3, c = ic * 3;
      const e1x = p[b] - p[a], e1y = p[b + 1] - p[a + 1], e1z = p[b + 2] - p[a + 2];
      const e2x = p[c] - p[a], e2y = p[c + 1] - p[a + 1], e2z = p[c + 2] - p[a + 2];
      let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
      const length = Math.sqrt(nx * nx + ny * ny + nz * nz);
      if (length < 1e-12) continue;
      nx /= length; ny /= length; nz /= length;
      const px = p[i] - p[a], py = p[i + 1] - p[a + 1], pz = p[i + 2] - p[a + 2];
      const gap = px * nx + py * ny + pz * nz;
      const before = (q[i] - q[a]) * nx + (q[i + 1] - q[a + 1]) * ny + (q[i + 2] - q[a + 2]) * nz;
      const side = before >= 0 ? 1 : -1;
      const depth = distance - side * gap;
      if (depth <= 0 || side * gap < -DEEPEST) continue;
      const d00 = e1x * e1x + e1y * e1y + e1z * e1z, d01 = e1x * e2x + e1y * e2y + e1z * e2z;
      const d11 = e2x * e2x + e2y * e2y + e2z * e2z;
      const d20 = px * e1x + py * e1y + pz * e1z, d21 = px * e2x + py * e2y + pz * e2z;
      const denominator = d00 * d11 - d01 * d01;
      const bb = (d11 * d20 - d01 * d21) / denominator, bc = (d00 * d21 - d01 * d20) / denominator, ba = 1 - bb - bc;
      if (ba < -EDGE_MARGIN || bb < -EDGE_MARGIN || bc < -EDGE_MARGIN) continue;
      const wa = w[ia] * ba * ba, wb = w[ib] * bb * bb, wc = w[ic] * bc * bc;
      const lambda = (side * depth) / (wv + wa + wb + wc);
      p[i] += nx * wv * lambda; p[i + 1] += ny * wv * lambda; p[i + 2] += nz * wv * lambda;
      const push = (j: number, share: number) => { p[j] -= nx * share; p[j + 1] -= ny * share; p[j + 2] -= nz * share; };
      push(a, w[ia] * ba * lambda); push(b, w[ib] * bb * lambda); push(c, w[ic] * bc * lambda);
    }
  }
}
