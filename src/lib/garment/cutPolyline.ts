import { polylineLength } from "@/lib/pattern/polylineLength";
import type { Point } from "@/types/pattern";

/** A line cut into consecutive parts whose lengths are in the given proportions; neighbouring parts share their end point. */
export function cutPolyline(points: Point[], shares: number[]): Point[][] {
  const total = polylineLength(points), sum = shares.reduce((a, b) => a + b, 0);
  const cuts = shares.slice(0, -1).map((_, k) => (shares.slice(0, k + 1).reduce((a, b) => a + b, 0) / sum) * total);
  const parts: Point[][] = [[points[0]]];
  let walked = 0;
  for (let i = 1; i < points.length; i++) {
    const from = points[i - 1], to = points[i], length = Math.hypot(to.x - from.x, to.y - from.y);
    while (parts.length <= cuts.length && cuts[parts.length - 1] < walked + length) {
      const t = (cuts[parts.length - 1] - walked) / length;
      const at = { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t };
      parts.at(-1)!.push(at);
      parts.push([at]);
    }
    parts.at(-1)!.push(to);
    walked += length;
  }
  return parts.map((part) => part.filter((point, k) => k === 0 || Math.hypot(point.x - part[k - 1].x, point.y - part[k - 1].y) > 1e-12));
}
