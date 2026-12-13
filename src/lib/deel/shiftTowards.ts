import type { Point } from "@/types/pattern";

/**
 * Moves an open curve `distance` mm along its normal, to the side facing `centre` (used for the neck curves, whose seam
 * allowance goes into the neck hole). Each point's normal comes from its neighbours.
 */
export function shiftTowards(points: Point[], centre: Point, distance: number): Point[] {
  return points.map((point, i) => {
    const before = points[Math.max(0, i - 1)];
    const after = points[Math.min(points.length - 1, i + 1)];
    const length = Math.hypot(after.x - before.x, after.y - before.y) || 1;
    const normal = { x: -(after.y - before.y) / length, y: (after.x - before.x) / length };
    const facing = normal.x * (centre.x - point.x) + normal.y * (centre.y - point.y) >= 0 ? 1 : -1;
    return { x: point.x + normal.x * distance * facing, y: point.y + normal.y * distance * facing };
  });
}
