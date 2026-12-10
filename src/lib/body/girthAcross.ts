import { hullGirth } from "./hullGirth";

type Triple = [number, number, number];

/**
 * Tape girth (m) round the given triangles in the plane through `point` square to `axis` (a unit vector): a limb measured across
 * itself rather than level. Where their edges cross the plane, wrapped by a taut tape (convex hull); 0 when nothing crosses.
 */
export function girthAcross(positions: Float64Array, triangles: ArrayLike<number>, point: Triple, axis: Triple): number {
  // Two directions in the plane, square to the axis and to each other.
  const helper: Triple = Math.abs(axis[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const u: Triple = [axis[1] * helper[2] - axis[2] * helper[1], axis[2] * helper[0] - axis[0] * helper[2], axis[0] * helper[1] - axis[1] * helper[0]];
  const length = Math.hypot(...u);
  u.forEach((value, k) => { u[k] = value / length; });
  const v: Triple = [axis[1] * u[2] - axis[2] * u[1], axis[2] * u[0] - axis[0] * u[2], axis[0] * u[1] - axis[1] * u[0]];
  const along = (i: number) => (positions[i] - point[0]) * axis[0] + (positions[i + 1] - point[1]) * axis[1] + (positions[i + 2] - point[2]) * axis[2];
  const flat: number[] = [];
  for (let t = 0; t < triangles.length; t += 3) for (let k = 0; k < 3; k++) {
    const a = triangles[t + k] * 3, b = triangles[t + ((k + 1) % 3)] * 3, da = along(a), db = along(b);
    if (da < 0 === db < 0) continue;
    const s = da / (da - db), x = [0, 1, 2].map((c) => positions[a + c] + (positions[b + c] - positions[a + c]) * s - point[c]);
    flat.push(x[0] * u[0] + x[1] * u[1] + x[2] * u[2], x[0] * v[0] + x[1] * v[1] + x[2] * v[2]);
  }
  return flat.length >= 6 ? hullGirth(flat) : 0;
}
