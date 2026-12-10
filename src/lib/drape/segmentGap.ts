const clamp = (value: number) => (value < 0 ? 0 : value > 1 ? 1 : value);

/** Squared distance between the straight edges a–b and c–d (offsets into `p`). Ericson, Real-Time Collision Detection, 5.1.9. */
export function segmentGap(p: Float64Array, a: number, b: number, c: number, d: number): number {
  const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2];
  const vx = p[d] - p[c], vy = p[d + 1] - p[c + 1], vz = p[d + 2] - p[c + 2];
  const rx = p[a] - p[c], ry = p[a + 1] - p[c + 1], rz = p[a + 2] - p[c + 2];
  const uu = ux * ux + uy * uy + uz * uz || 1e-18, vv = vx * vx + vy * vy + vz * vz || 1e-18, uv = ux * vx + uy * vy + uz * vz;
  const ur = ux * rx + uy * ry + uz * rz, vr = vx * rx + vy * ry + vz * rz;
  const cross = uu * vv - uv * uv;
  let s = cross > 1e-18 ? clamp((uv * vr - ur * vv) / cross) : 0;
  let t = (uv * s + vr) / vv;
  if (t < 0 || t > 1) { t = clamp(t); s = clamp((uv * t - ur) / uu); }
  const x = rx + ux * s - vx * t, y = ry + uy * s - vy * t, z = rz + uz * s - vz * t;
  return x * x + y * y + z * z;
}
