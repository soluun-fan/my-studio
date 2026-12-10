import type { SelfContact } from "@/types/contact";
import { growList } from "./growList";
import { isNearTriangle } from "./isNearTriangle";
import { keepPairs } from "./keepPairs";

/**
 * Brings the list of points near triangles up to date. Only what has moved (`near.moved`) is looked up again: moved points among all
 * triangles, and triangles with a moved corner among the points that stayed. A point's own neighbourhood touches it through the cloth and is left out.
 */
export function listNearPoints(triangles: Uint32Array, contact: SelfContact) {
  const { ringStart, ringList, reach, mark, near } = contact;
  const { moved, builtAt: p, pointGrid, triangleGrid } = near, spare = reach - contact.distance;
  const hasMoved = (t: number) => moved[triangles[t]] === 1 || moved[triangles[t + 1]] === 1 || moved[triangles[t + 2]] === 1;
  const markRound = (v: number, as: number) => {
    mark[v] = as;
    for (let k = ringStart[v]; k < ringStart[v + 1]; k++) mark[ringList[k]] = as;
  };
  const add = (v: number, t: number) => {
    if (v >= contact.own && triangles[t] >= contact.own && triangles[t + 1] >= contact.own && triangles[t + 2] >= contact.own) return;
    if (!isNearTriangle(p, v * 3, triangles[t] * 3, triangles[t + 1] * 3, triangles[t + 2] * 3, reach, spare)) return;
    near.points = growList(near.points, near.pointCount + 2);
    near.points[near.pointCount++] = v; near.points[near.pointCount++] = t;
  };
  near.pointCount = keepPairs(near.points, near.pointCount, (v, t) => moved[v] === 1 || hasMoved(t));
  mark.fill(-1);
  for (let v = 0; v < moved.length; v++) if (moved[v]) pointGrid.place(v, p[v * 3], p[v * 3 + 1], p[v * 3 + 2], 0);
  for (let t = 0; t < triangles.length; t += 3) {
    if (!hasMoved(t)) continue;
    const a = triangles[t] * 3, b = triangles[t + 1] * 3, c = triangles[t + 2] * 3;
    const x = (p[a] + p[b] + p[c]) / 3, y = (p[a + 1] + p[b + 1] + p[c + 1]) / 3, z = (p[a + 2] + p[b + 2] + p[c + 2]) / 3;
    const corner = (i: number) => (p[i] - x) ** 2 + (p[i + 1] - y) ** 2 + (p[i + 2] - z) ** 2;
    const radius = Math.sqrt(Math.max(corner(a), corner(b), corner(c)));
    triangleGrid.place(t / 3, x, y, z, radius);
    const { found, count } = pointGrid.around(x, y, z, radius + reach);
    const as = moved.length + t;
    for (let k = 0; k < 3; k++) markRound(triangles[t + k], as);
    for (let k = 0; k < count; k++) if (!moved[found[k]] && mark[found[k]] !== as) add(found[k], t);
  }
  for (let v = 0; v < moved.length; v++) {
    if (!moved[v]) continue;
    const { found, count } = triangleGrid.around(p[v * 3], p[v * 3 + 1], p[v * 3 + 2], reach);
    markRound(v, v);
    for (let k = 0; k < count; k++) {
      const t = found[k] * 3;
      if (mark[triangles[t]] !== v && mark[triangles[t + 1]] !== v && mark[triangles[t + 2]] !== v) add(v, t);
    }
  }
}
