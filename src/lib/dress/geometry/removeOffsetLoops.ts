import type { Point } from "@/types/pattern";

/** How many edges ahead a loop may span; offset loops at tight curves are short. */
const WINDOW = 24;

const intersection = (a1: Point, a2: Point, b1: Point, b2: Point): Point | null => {
  const r = { x: a2.x - a1.x, y: a2.y - a1.y };
  const s = { x: b2.x - b1.x, y: b2.y - b1.y };
  const denominator = r.x * s.y - r.y * s.x;
  if (Math.abs(denominator) < 1e-12) return null;
  const t = ((b1.x - a1.x) * s.y - (b1.y - a1.y) * s.x) / denominator;
  const u = ((b1.x - a1.x) * r.y - (b1.y - a1.y) * r.x) / denominator;
  if (t <= 0 || t >= 1 || u <= 0 || u >= 1) return null;
  return { x: a1.x + r.x * t, y: a1.y + r.y * t };
};

const removeLoops = (polygon: Point[]): Point[] => {
  const points = [...polygon];
  let i = 0;
  while (i < points.length) {
    let removed = false;
    for (let step = 2; step <= WINDOW && i + step + 1 < points.length && !removed; step++) {
      const j = i + step;
      const crossing = intersection(points[i], points[i + 1], points[j], points[j + 1]);
      if (!crossing) continue;
      points.splice(i + 1, step, crossing);
      removed = true;
    }
    if (!removed) i++;
  }
  return points;
};

/**
 * Cuts out the small loops an outward offset makes where a seam curves tighter than its allowance
 * (what a polygon-union offset such as Clipper does). Each loop is replaced by its crossing point.
 * A second pass on the polygon rotated by half catches loops that straddle its first point.
 */
export function removeOffsetLoops(polygon: Point[]): Point[] {
  const once = removeLoops(polygon);
  const half = Math.floor(once.length / 2);
  return removeLoops([...once.slice(half), ...once.slice(0, half)]);
}
