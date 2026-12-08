import type { Point } from "@/types/pattern";
import { pointInPolygon } from "./pointInPolygon";

/** The sampled seam and its segment midpoints must lie inside/on the cut polygon (0.1 mm rounding tolerance). */
export function containsPolyline(polygon: Point[], seam: Point[]): boolean {
  const within = (point: Point) => {
    if (!Number.isFinite(point.x + point.y)) return false;
    if (pointInPolygon(point, polygon)) return true;
    return polygon.some((a, i) => {
      const b = polygon[(i + 1) % polygon.length];
      const dx = b.x - a.x, dy = b.y - a.y;
      const t = Math.max(0, Math.min(1, ((point.x - a.x) * dx + (point.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
      return Math.hypot(point.x - a.x - dx * t, point.y - a.y - dy * t) <= 0.1;
    });
  };
  return seam.every((point, i) => {
    const next = seam[(i + 1) % seam.length];
    return within(point) && within({ x: (point.x + next.x) / 2, y: (point.y + next.y) / 2 });
  });
}
