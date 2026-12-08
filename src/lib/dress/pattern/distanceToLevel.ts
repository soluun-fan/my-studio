import type { Point } from "@/types/pattern";

/** Length along a top-down polyline until it first reaches height `y` (the whole length if it never does). */
export function distanceToLevel(points: Point[], y: number): number {
  let total = 0;
  for (let index = 1; index < points.length; index += 1) {
    const from = points[index - 1];
    const to = points[index];
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    if (to.y >= y && from.y < y) return total + length * ((y - from.y) / (to.y - from.y));
    total += length;
  }
  return total;
}
