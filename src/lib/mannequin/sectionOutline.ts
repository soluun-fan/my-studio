import { convexHull } from "@/lib/body/convexHull";
import { planeCrossings } from "@/lib/body/planeCrossings";

/** A body section as padding or a taut tape sees it: hollows bridged. `radius(angle)` runs from its centre, angle 0 = front. */
export type SectionOutline = { x: number; z: number; radius: (angle: number) => number };

/** The convex outline of the given triangles' cut at height y, or null where nothing is cut. */
export function sectionOutline(positions: Float64Array, triangles: ArrayLike<number>, y: number): SectionOutline | null {
  const hull = convexHull(planeCrossings(positions, triangles, y));
  if (hull.length < 3) return null;
  const xs = hull.map((point) => point[0]), zs = hull.map((point) => point[1]);
  const x = (Math.min(...xs) + Math.max(...xs)) / 2, z = (Math.min(...zs) + Math.max(...zs)) / 2;
  const radius = (angle: number) => {
    const dx = Math.sin(angle), dz = Math.cos(angle);
    let best = 0;
    for (let k = 0; k < hull.length; k++) {
      const ax = hull[k][0] - x, az = hull[k][1] - z;
      const ex = hull[(k + 1) % hull.length][0] - x - ax, ez = hull[(k + 1) % hull.length][1] - z - az;
      const cross = dx * ez - dz * ex;
      if (Math.abs(cross) < 1e-12) continue;
      const along = (ax * ez - az * ex) / cross, share = (ax * dz - az * dx) / cross;
      if (share >= -1e-9 && share <= 1 + 1e-9 && along > best) best = along;
    }
    return best;
  };
  return { x, z, radius };
}
