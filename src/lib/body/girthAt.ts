import { hullGirth } from "./hullGirth";

/**
 * Tape girth (m) at height y over the given triangles: where their edges cross the horizontal plane, wrapped by a
 * taut tape (convex hull). Open cuts (a torso cut off at the arms) are fine; 0 when nothing crosses.
 */
export function girthAt(positions: Float64Array, triangles: Uint16Array, y: number): number {
  const points: number[] = [];
  for (let t = 0; t < triangles.length; t += 3) {
    for (let k = 0; k < 3; k++) {
      const a = triangles[t + k] * 3, b = triangles[t + ((k + 1) % 3)] * 3;
      const ya = positions[a + 1] - y, yb = positions[b + 1] - y;
      if ((ya < 0) === (yb < 0)) continue;
      const s = ya / (ya - yb);
      points.push(positions[a] + (positions[b] - positions[a]) * s, positions[a + 2] + (positions[b + 2] - positions[a + 2]) * s);
    }
  }
  return points.length >= 6 ? hullGirth(Float64Array.from(points)) : 0;
}
