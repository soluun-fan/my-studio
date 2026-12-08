import { convexHull } from "./convexHull";

/** Tape-measure girth of a loop of (x, z) points: the perimeter of its convex hull, as a tape spans hollows. */
export function hullGirth(loop: ArrayLike<number>): number {
  const hull = convexHull(loop);
  let perimeter = 0;
  for (let k = 0; k < hull.length; k++) {
    const [ax, az] = hull[k], [bx, bz] = hull[(k + 1) % hull.length];
    perimeter += Math.hypot(bx - ax, bz - az);
  }
  return perimeter;
}
