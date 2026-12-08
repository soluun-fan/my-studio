import type { Point } from "@/types/pattern";

const cross = (o: Point, a: Point, b: Point) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);

/** True when segments a1–a2 and b1–b2 cross or touch (shared ends of neighbours are skipped by the caller). */
const segmentsMeet = (a1: Point, a2: Point, b1: Point, b2: Point) => {
  const d1 = cross(b1, b2, a1);
  const d2 = cross(b1, b2, a2);
  const d3 = cross(a1, a2, b1);
  const d4 = cross(a1, a2, b2);
  return d1 * d2 <= 0 && d3 * d4 <= 0 && !(d1 === 0 && d2 === 0);
};

/** A closed polygon (last point joins the first) whose edges never cross each other. */
export function isSimplePolygon(points: Point[]): boolean {
  const count = points.length;
  if (count < 3) return false;
  if (points.some((p) => !Number.isFinite(p.x) || !Number.isFinite(p.y))) return false;

  for (let i = 0; i < count; i++) {
    const a1 = points[i];
    const a2 = points[(i + 1) % count];
    for (let j = i + 2; j < count; j++) {
      if (i === 0 && j === count - 1) continue; // neighbours across the closing edge
      if (segmentsMeet(a1, a2, points[j], points[(j + 1) % count])) return false;
    }
  }
  return true;
}
