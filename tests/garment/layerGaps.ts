/** Median distance from `centre` (x, z) of the points in a band `y ± 2 cm` high, in `count` directions round the body (NaN where none). */
function bandRadii(points: ArrayLike<number>, y: number, centre: { x: number; z: number }, count: number) {
  const buckets: number[][] = Array.from({ length: count }, () => []);
  for (let v = 0; v < points.length; v += 3) {
    if (Math.abs(points[v + 1] - y) > 0.02) continue;
    const [x, z] = [points[v] - centre.x, points[v + 2] - centre.z];
    buckets[Math.floor(((Math.atan2(z, x) + Math.PI) / (2 * Math.PI)) * count) % count].push(Math.hypot(x, z));
  }
  return buckets.map((radii) => (radii.length ? radii.sort((a, b) => a - b)[radii.length >> 1] : NaN));
}

/**
 * How far (m) a garment worn over another lies outside it round the body at height `y` (m): in each of 24 directions, the outer
 * cloth's median distance from the inner cloth's centre there less the inner's. Only directions where both have cloth; negative
 * where the outer lies inside the inner.
 */
export function layerGaps(inner: ArrayLike<number>, outer: ArrayLike<number>, y: number): number[] {
  const centre = { x: 0, z: 0 };
  let found = 0;
  for (let v = 0; v < inner.length; v += 3) {
    if (Math.abs(inner[v + 1] - y) > 0.02) continue;
    centre.x += inner[v]; centre.z += inner[v + 2]; found++;
  }
  if (!found) return [];
  centre.x /= found; centre.z /= found;
  const below = bandRadii(inner, y, centre, 24), over = bandRadii(outer, y, centre, 24);
  return below.map((radius, k) => over[k] - radius).filter(Number.isFinite);
}
