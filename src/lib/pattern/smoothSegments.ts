import type { OutlineSegment, Point } from "@/types/pattern";

/** A point a curve passes, and the way it runs there when that is known (any length); else it runs along its neighbours. */
export type CurvePoint = Point & { along?: Point };

/**
 * A smooth curve drawn through `points` as one edge of an outline: a cubic between each pair, its handles a third of the span
 * along the curve's direction at each end (as a flexible curve laid through the drafted points). Every segment but the last
 * `continues` in the next, so the whole is one edge.
 */
export function smoothSegments(points: CurvePoint[], edge: string): OutlineSegment[] {
  const along = points.map((point, k): Point => {
    const [before, after] = [points[Math.max(0, k - 1)], points[Math.min(points.length - 1, k + 1)]];
    const { x, y } = point.along ?? { x: after.x - before.x, y: after.y - before.y }, length = Math.hypot(x, y);
    return { x: x / length, y: y / length };
  });
  return points.slice(1).map((to, k) => {
    const from = points[k], third = Math.hypot(to.x - from.x, to.y - from.y) / 3;
    return {
      kind: "cubic", to: { x: to.x, y: to.y }, edge, ...(k < points.length - 2 && { continues: true }),
      c1: { x: from.x + along[k].x * third, y: from.y + along[k].y * third }, c2: { x: to.x - along[k + 1].x * third, y: to.y - along[k + 1].y * third },
    };
  });
}
