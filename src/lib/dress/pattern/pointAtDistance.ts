import type { Point } from "@/types/pattern";

/** The point `distance` along a polyline and the unit tangent there (clamped to the ends). */
export function pointAtDistance(points: Point[], distance: number): { point: Point; tangent: Point } {
  let remaining = Math.max(0, distance);
  for (let index = 1; index < points.length; index += 1) {
    const from = points[index - 1];
    const to = points[index];
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    if (length === 0) continue;
    const tangent = { x: (to.x - from.x) / length, y: (to.y - from.y) / length };
    if (remaining <= length || index === points.length - 1) {
      const t = Math.min(remaining, length);
      return { point: { x: from.x + tangent.x * t, y: from.y + tangent.y * t }, tangent };
    }
    remaining -= length;
  }
  return { point: points[0], tangent: { x: 0, y: 1 } };
}
