import type { InternalLine } from "@/types/internalLines";
import type { Point } from "@/types/pattern";
import { linePolyline } from "./linePolyline";

/** How far along an internal line by length (0–1) the place nearest `point` lies (cm, the piece's own frame). */
export function nearestOnLine(line: Pick<InternalLine, "start" | "path">, point: Point): number {
  const points = linePolyline(line);
  const lengths = points.slice(1).map((p, k) => Math.hypot(p.x - points[k].x, p.y - points[k].y));
  const total = lengths.reduce((sum, length) => sum + length, 0) || 1;
  let best = { at: 0, distance: Infinity }, walked = 0;
  lengths.forEach((length, k) => {
    const a = points[k], b = points[k + 1], dx = b.x - a.x, dy = b.y - a.y;
    const t = length > 0 ? Math.min(1, Math.max(0, ((point.x - a.x) * dx + (point.y - a.y) * dy) / (length * length))) : 0;
    const distance = Math.hypot(a.x + dx * t - point.x, a.y + dy * t - point.y);
    if (distance < best.distance) best = { at: (walked + t * length) / total, distance };
    walked += length;
  });
  return best.at;
}
