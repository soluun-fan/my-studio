import type { OutlineAt } from "@/types/sewing";
import type { OutlineSegment, Point } from "@/types/pattern";
import { segmentPolyline } from "./segmentPolyline";

/** Ends closer than this share of a segment snap to the end, so a click near a corner means the corner. */
const SNAP_SHARE = 0.04;

/**
 * The place on a piece's outline (cm, its own frame) nearest `point`: the segment and how far along it by length (0–1).
 * Only the segments listed in `among` are searched, when given (the one the pointer is over). Unsnapped, a place near a corner
 * stays where it is (a seam end carried to a re-cut outline must not move).
 */
export function nearestOnOutline(start: Point, outline: readonly OutlineSegment[], point: Point, among?: number[], isSnapped = true): OutlineAt {
  let best = { segment: 0, at: 0, distance: Infinity };
  let from = start;
  outline.forEach((segment, index) => {
    const points = segmentPolyline(from, segment);
    from = segment.to;
    if (among && !among.includes(index)) return;
    const lengths = points.slice(1).map((p, k) => Math.hypot(p.x - points[k].x, p.y - points[k].y));
    const total = lengths.reduce((sum, length) => sum + length, 0) || 1;
    let walked = 0;
    lengths.forEach((length, k) => {
      const a = points[k], b = points[k + 1], dx = b.x - a.x, dy = b.y - a.y;
      const t = length > 0 ? Math.min(1, Math.max(0, ((point.x - a.x) * dx + (point.y - a.y) * dy) / (length * length))) : 0;
      const distance = Math.hypot(a.x + dx * t - point.x, a.y + dy * t - point.y);
      if (distance < best.distance) best = { segment: index, at: (walked + t * length) / total, distance };
      walked += length;
    });
  });
  const at = !isSnapped ? best.at : best.at < SNAP_SHARE ? 0 : best.at > 1 - SNAP_SHARE ? 1 : best.at;
  return { segment: best.segment, at };
}
