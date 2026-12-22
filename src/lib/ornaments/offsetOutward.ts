import type { Point } from "@/types/pattern";

/** Longest a corner's offset may grow (times the distance), so a sharp turn does not throw a point far out. */
const MITRE = 2;

/**
 * A walked line (m) moved `distance` to its right (`side` 1) or left (−1): each point along the mean of its two segments' normals,
 * lengthened at a corner so the offset line stays `distance` from both, within `MITRE`.
 */
export function offsetOutward(points: readonly Point[], distance: number, side: 1 | -1): Point[] {
  const normal = (a: Point, b: Point) => { const length = Math.hypot(b.x - a.x, b.y - a.y) || 1; return { x: (side * (b.y - a.y)) / length, y: (side * -(b.x - a.x)) / length }; };
  return points.map((point, k) => {
    const before = k > 0 ? normal(points[k - 1], point) : undefined, after = k < points.length - 1 ? normal(point, points[k + 1]) : undefined;
    const a = before ?? after!, b = after ?? before!;
    const mean = { x: a.x + b.x, y: a.y + b.y }, length = Math.hypot(mean.x, mean.y);
    if (length < 1e-9) return { x: point.x + a.x * distance, y: point.y + a.y * distance };
    const unit = { x: mean.x / length, y: mean.y / length }, stretch = Math.min(MITRE, 1 / Math.max(1e-6, unit.x * a.x + unit.y * a.y));
    return { x: point.x + unit.x * distance * stretch, y: point.y + unit.y * distance * stretch };
  });
}
