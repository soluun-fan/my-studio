/** Weft stretch, warp stretch and shear of a triangle with corners p0, p1, p2 for a flat inverse edge matrix. */
export function grainStrain(positions: Float64Array, i0: number, i1: number, i2: number, inverse: ArrayLike<number>, at = 0) {
  const [d00, d01, d10, d11] = [inverse[at], inverse[at + 1], inverse[at + 2], inverse[at + 3]];
  const e1 = [0, 1, 2].map((k) => positions[i1 * 3 + k] - positions[i0 * 3 + k]);
  const e2 = [0, 1, 2].map((k) => positions[i2 * 3 + k] - positions[i0 * 3 + k]);
  const u = e1.map((value, k) => value * d00 + e2[k] * d10);
  const v = e1.map((value, k) => value * d01 + e2[k] * d11);
  const lu = Math.hypot(u[0], u[1], u[2]), lv = Math.hypot(v[0], v[1], v[2]);
  return [lu, lv, (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / (lu * lv || 1)];
}
