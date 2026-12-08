import type { Point } from "@/types/pattern";

/** Distance from a pattern point to the nearest constrained internal segment. */
export function distanceToSegments(points: Point[], segments: [number, number][], x: number, y: number): number {
  let best = Infinity;
  for (const [from, to] of segments) {
    const a = points[from], b = points[to], dx = b.x - a.x, dy = b.y - a.y;
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(x - a.x - dx * t, y - a.y - dy * t));
  }
  return best;
}
