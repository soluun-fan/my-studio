import type { EdgeRing } from "@/types/shaping";

/** A narrow edge (a cuff) would double its cloth within a few centimetres of pull: it counts as at least this wide (cm). */
const LEAST_RADIUS = 14;

/** How much fuller (a ratio) one cm of sideways pull makes a part: the pull widens its edge as a circle grows. */
export function fullnessPerCm({ points, centre }: EdgeRing): number {
  const radius = points.reduce((sum, point) => sum + Math.hypot(...point.map((value, axis) => value - centre[axis])), 0) / points.length;
  return 1 / Math.max(LEAST_RADIUS, radius * 100);
}
