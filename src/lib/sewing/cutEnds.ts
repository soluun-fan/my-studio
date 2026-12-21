import { pointInPolygon } from "@/lib/dress/geometry/pointInPolygon";
import { flattenOutline } from "@/lib/pattern/flattenOutline";
import type { CutRefusal } from "@/types/cutPiece";
import type { InternalLine } from "@/types/internalLines";
import type { OutlineSegment, Point } from "@/types/pattern";
import type { OutlineAt } from "@/types/sewing";
import { linePolyline } from "./linePolyline";
import { nearestOnOutline } from "./nearestOnOutline";
import { pointOnOutline } from "./pointOnOutline";

/** How far (cm) a cut line's end may lie from the outline, and how near a corner it takes the corner. */
const REACH_CM = 0.5, CORNER_CM = 0.3;

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

/** Where two straight pieces cross, if they do (ends included). */
function crossing(a: Point, b: Point, c: Point, d: Point): Point | null {
  const r = { x: b.x - a.x, y: b.y - a.y }, s = { x: d.x - c.x, y: d.y - c.y }, denominator = r.x * s.y - r.y * s.x;
  if (Math.abs(denominator) < 1e-12) return null;
  const t = ((c.x - a.x) * s.y - (c.y - a.y) * s.x) / denominator, u = ((c.x - a.x) * r.y - (c.y - a.y) * r.x) / denominator;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? { x: a.x + r.x * t, y: a.y + r.y * t } : null;
}

/** The place on the outline a cut line's end reaches, a corner when it is that near one; null when the end is off the outline. */
function reached(start: Point, outline: readonly OutlineSegment[], end: Point): { place: OutlineAt; at: Point } | null {
  const place = nearestOnOutline(start, outline, end, undefined, false);
  const at = pointOnOutline(start, outline, place);
  if (!at || distance(at, end) > REACH_CM) return null;
  const from = place.segment === 0 ? start : outline[place.segment - 1].to, to = outline[place.segment].to;
  if (distance(at, from) < CORNER_CM) return { place: { segment: place.segment, at: 0 }, at: from };
  if (distance(at, to) < CORNER_CM) return { place: { segment: (place.segment + 1) % outline.length, at: 0 }, at: to };
  return { place, at };
}

/**
 * Where a cut line (B9) meets a piece's outline (cm, the piece's own frame): the places its first and last ends reach, and those
 * points. Refused when it is a closed shape, an end does not reach the outline, both ends meet it at one place, or the line leaves
 * the piece (crosses its outline, or runs outside it) between its ends.
 */
export function cutEnds(start: Point, outline: readonly OutlineSegment[], line: InternalLine):
  { from: OutlineAt; to: OutlineAt; fromPoint: Point; toPoint: Point } | { reason: CutRefusal } {
  if (line.isClosed) return { reason: "closed-shape" };
  const points = linePolyline(line);
  const first = reached(start, outline, points[0]), last = reached(start, outline, points.at(-1)!);
  if (!first || !last) return { reason: "end-off-edge" };
  if (distance(first.at, last.at) < REACH_CM) return { reason: "ends-together" };
  const polygon = flattenOutline(start, [...outline]).points;
  const isNearEnd = (point: Point) => distance(point, points[0]) <= REACH_CM || distance(point, points.at(-1)!) <= REACH_CM;
  for (let i = 1; i < points.length; i++) {
    for (let j = 0; j < polygon.length; j++) {
      const at = crossing(points[i - 1], points[i], polygon[j], polygon[(j + 1) % polygon.length]);
      if (at && !isNearEnd(at)) return { reason: "leaves-piece" };
    }
  }
  const inner = points.slice(1, -1).filter((point) => !isNearEnd(point));
  const middles = points.slice(1).map((point, k) => ({ x: (point.x + points[k].x) / 2, y: (point.y + points[k].y) / 2 })).filter((point) => !isNearEnd(point));
  if (![...inner, ...middles].every((point) => pointInPolygon(point, polygon))) return { reason: "leaves-piece" };
  return { from: first.place, to: last.place, fromPoint: first.at, toPoint: last.at };
}
