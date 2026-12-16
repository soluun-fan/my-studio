import { convexHull } from "@/lib/body/convexHull";
import type { TapeLoop } from "@/types/tape";

/** A taut tape round (x, z) points given as a flat list: their convex hull and its perimeter (m); null with too few points to wrap. */
export function tapeLoopOf(flat: ArrayLike<number>): TapeLoop | null {
  if (flat.length < 6) return null;
  const points = convexHull(flat);
  if (points.length < 3) return null;
  let girth = 0;
  for (let k = 0; k < points.length; k++) {
    const [ax, az] = points[k], [bx, bz] = points[(k + 1) % points.length];
    girth += Math.hypot(bx - ax, bz - az);
  }
  return { points, girth };
}
