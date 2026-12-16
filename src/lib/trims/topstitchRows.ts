import { pointInPolygon } from "@/lib/dress/geometry/pointInPolygon";
import { segmentPolyline } from "@/lib/sewing/segmentPolyline";
import { spanPoints } from "@/lib/sewing/spanPoints";
import type { OutlineSegment, Point } from "@/types/pattern";
import type { Topstitch } from "@/types/trims";

/** Points of the edge closer than this (cm) are one point. */
const SAME_CM = 1e-4;
/** A row's corner is pushed out at most this many times its distance, so a sharp corner never throws a spike. */
const MOST_MITRE = 2;

/** The left-hand unit normal of a step from `a` to `b`. */
const leftOf = (a: Point, b: Point) => {
  const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  return { x: -(b.y - a.y) / length, y: (b.x - a.x) / length };
};

/** The polyline moved `distance` cm to its left (negative: right), its corners mitred. */
function offset(points: Point[], distance: number): Point[] {
  return points.map((point, i) => {
    const before = i > 0 ? leftOf(points[i - 1], point) : null, after = i < points.length - 1 ? leftOf(point, points[i + 1]) : null;
    const sum = { x: (before?.x ?? 0) + (after?.x ?? 0), y: (before?.y ?? 0) + (after?.y ?? 0) };
    const length = Math.hypot(sum.x, sum.y);
    if (length < 1e-9) return { x: point.x + (before ?? after)!.x * distance, y: point.y + (before ?? after)!.y * distance };
    const normal = { x: sum.x / length, y: sum.y / length };
    // At a corner the row keeps its distance from both sides: 1 / cos of half the turn, capped.
    const cos = before && after ? Math.max(1 / MOST_MITRE, normal.x * before.x + normal.y * before.y) : 1;
    return { x: point.x + (normal.x * distance) / cos, y: point.y + (normal.y * distance) / cos };
  });
}

/**
 * The rows of thread of a topstitch (G3), in cm in the piece's own frame: its span of the outline moved into the piece by
 * `inset`, then each further row by `gap`. Which side is inside is found from the piece's outline, whichever way the span runs.
 * Empty when the span has no length.
 */
export function topstitchRows(start: Point, outline: readonly OutlineSegment[], stitch: Pick<Topstitch, "from" | "to" | "isBackwards" | "rows" | "inset" | "gap">): Point[][] {
  const edge = spanPoints(start, outline, stitch).filter((point, i, all) => i === 0 || Math.hypot(point.x - all[i - 1].x, point.y - all[i - 1].y) > SAME_CM);
  if (edge.length < 2) return [];
  const polygon: Point[] = [];
  let at = start;
  for (const segment of outline) { polygon.push(...segmentPolyline(at, segment).slice(1)); at = segment.to; }
  // Into the piece is to the left of the span if a point just left of its middle step lies inside the outline.
  const middle = Math.floor((edge.length - 1) / 2), a = edge[middle], b = edge[middle + 1], left = leftOf(a, b), probe = 0.05;
  const isLeftIn = pointInPolygon({ x: (a.x + b.x) / 2 + left.x * probe, y: (a.y + b.y) / 2 + left.y * probe }, polygon);
  const side = isLeftIn ? 1 : -1;
  return Array.from({ length: stitch.rows }, (_, row) => offset(edge, side * (stitch.inset + row * stitch.gap)));
}
