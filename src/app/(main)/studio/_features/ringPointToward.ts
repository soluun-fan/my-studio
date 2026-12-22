import type { EdgeRing, Vec3 } from "@/types/shaping";

const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** The point of an edge lying furthest in a direction: the nearest to the camera, or the one at the picture's right. */
export function ringPointToward(rings: EdgeRing[], toward: Vec3): { ring: EdgeRing; at: Vec3 } | null {
  let best: { ring: EdgeRing; at: Vec3 } | null = null;
  for (const ring of rings) for (const at of ring.points) if (!best || dot(at, toward) > dot(best.at, toward)) best = { ring, at };
  return best;
}
