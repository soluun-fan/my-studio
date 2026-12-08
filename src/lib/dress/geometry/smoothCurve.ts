import type { OutlineSegment, Point } from "@/types/pattern";
import { distance } from "./distance";
import { unitVector } from "./unitVector";

const normalize = (v: Point): Point => {
  const length = Math.hypot(v.x, v.y);
  return { x: v.x / length, y: v.y / length };
};

/**
 * A smooth curve through every point (chord-scaled Catmull-Rom as cubic Béziers).
 * `startDir` and `endDir` fix the tangent at the ends, so the curve meets the next seam at a set angle
 * (trueing rule 1, ALD p.32). Interior tangents point from the previous point to the next one.
 */
export function smoothCurve(points: Point[], startDir: Point, endDir: Point): OutlineSegment[] {
  const last = points.length - 1;
  const directions = points.map((_, i) => {
    if (i === 0) return normalize(startDir);
    if (i === last) return normalize(endDir);
    return unitVector(points[i - 1], points[i + 1]);
  });

  return points.slice(1).map((to, index) => {
    const from = points[index];
    const handle = distance(from, to) / 3;
    const startTangent = directions[index];
    const endTangent = directions[index + 1];
    return {
      kind: "cubic" as const,
      c1: { x: from.x + startTangent.x * handle, y: from.y + startTangent.y * handle },
      c2: { x: to.x - endTangent.x * handle, y: to.y - endTangent.y * handle },
      to,
    };
  });
}
