import type { Point } from "@/types/pattern";

/** Direction from `from` to `to`, length 1. */
export function unitVector(from: Point, to: Point): Point {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  return { x: (to.x - from.x) / length, y: (to.y - from.y) / length };
}
