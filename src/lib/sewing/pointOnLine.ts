import type { InternalLine } from "@/types/internalLines";
import type { Point } from "@/types/pattern";
import { linePolyline } from "./linePolyline";

/** The point (cm, the piece's own frame) `at` of the way along an internal line by length (0–1, clamped). */
export function pointOnLine(line: Pick<InternalLine, "start" | "path">, at: number): Point {
  const points = linePolyline(line);
  const lengths = points.slice(1).map((p, k) => Math.hypot(p.x - points[k].x, p.y - points[k].y));
  let left = Math.min(1, Math.max(0, at)) * lengths.reduce((sum, length) => sum + length, 0);
  for (let k = 0; k < lengths.length; k++) {
    if (left <= lengths[k] || k === lengths.length - 1) {
      const t = lengths[k] > 0 ? Math.min(1, left / lengths[k]) : 0;
      return { x: points[k].x + (points[k + 1].x - points[k].x) * t, y: points[k].y + (points[k + 1].y - points[k].y) * t };
    }
    left -= lengths[k];
  }
  return points[0];
}
