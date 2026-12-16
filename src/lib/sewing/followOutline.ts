import type { OutlineSegment, Point } from "@/types/pattern";
import type { OutlineAt } from "@/types/sewing";
import { nearestOnOutline } from "./nearestOnOutline";
import { pointOnOutline } from "./pointOnOutline";

type Shape = { start: Point; outline: readonly OutlineSegment[] };

/**
 * A place on a piece's outline carried over to the same piece re-cut with points added or removed (C1; seam ends, topstitch
 * ends): the point it marked before, then the nearest place on the new outline. With the same number of segments the place is
 * kept as it is, so a seam end rides along when an edge is dragged or bent.
 */
export function followOutline(at: OutlineAt, before: Shape, after: Shape): OutlineAt {
  if (before.outline.length === after.outline.length) return at;
  const point = pointOnOutline(before.start, before.outline, at);
  return point ? nearestOnOutline(after.start, after.outline, point, undefined, false) : at;
}
