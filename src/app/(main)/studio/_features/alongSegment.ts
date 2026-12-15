import { cubicPoint } from "@/lib/pattern/cubicPoint";
import type { OutlineSegment, Point } from "@/types/pattern";

const STEPS = 96;

/** How far along a segment drawn from `from` (0–1, its own parameter) the point nearest `point` lies, kept off its ends. */
export function alongSegment(from: Point, segment: OutlineSegment, point: Point): number {
  let [best, nearest] = [0.5, Infinity];
  for (let k = 1; k < STEPS; k++) {
    const t = k / STEPS;
    const at = segment.kind === "cubic" ? cubicPoint(from, segment.c1, segment.c2, segment.to, t) : { x: from.x + (segment.to.x - from.x) * t, y: from.y + (segment.to.y - from.y) * t };
    const distance = Math.hypot(at.x - point.x, at.y - point.y);
    if (distance < nearest) [best, nearest] = [t, distance];
  }
  return best;
}
