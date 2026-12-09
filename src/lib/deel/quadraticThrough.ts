import type { Point } from "@/types/pattern";

/** Points of the quadratic curve from `start` to `end` that passes through `through` halfway (t = 0.5). */
export function quadraticThrough(start: Point, through: Point, end: Point, steps = 12): Point[] {
  const control = { x: 2 * through.x - (start.x + end.x) / 2, y: 2 * through.y - (start.y + end.y) / 2 };
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const a = (1 - t) * (1 - t);
    const b = 2 * (1 - t) * t;
    const c = t * t;
    return { x: a * start.x + b * control.x + c * end.x, y: a * start.y + b * control.y + c * end.y };
  });
}
