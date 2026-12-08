import { hullGirth } from "./hullGirth";
import { planeCrossings } from "./planeCrossings";

/**
 * Tape girth (m) at height y over the given triangles: where their edges cross the horizontal plane, wrapped by a
 * taut tape (convex hull). Open cuts (a torso cut off at the arms) are fine; 0 when nothing crosses.
 */
export function girthAt(positions: Float64Array, triangles: ArrayLike<number>, y: number): number {
  const points = planeCrossings(positions, triangles, y);
  return points.length >= 6 ? hullGirth(points) : 0;
}
