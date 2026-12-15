import type { OutlineSegment, Point } from "@/types/pattern";

/** A point clicked with the polygon tool: a corner, or a curve point the outline passes smoothly through (Ctrl / Cmd + click). */
export type DrawnPoint = { at: Point; isCurve: boolean };

const lerp = (a: Point, b: Point, t: number): Point => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

/**
 * The closed outline through the points clicked (CLO's polygon tool): straight between corners; next to a curve point the
 * segment is a cubic whose handle there follows the line through its neighbours (Catmull-Rom tangents, a sixth of the span
 * either side), so the outline is smooth at curve points and sharp at corners.
 */
export function drawnOutline(points: DrawnPoint[]): { start: Point; outline: OutlineSegment[] } {
  const n = points.length;
  const at = (k: number) => points[(k + n) % n];
  const tangent = (k: number): Point => ({ x: (at(k + 1).at.x - at(k - 1).at.x) / 6, y: (at(k + 1).at.y - at(k - 1).at.y) / 6 });
  const outline = points.map((point, k): OutlineSegment => {
    const next = at(k + 1);
    if (!point.isCurve && !next.isCurve) return { kind: "line", to: next.at };
    const c1 = point.isCurve ? { x: point.at.x + tangent(k).x, y: point.at.y + tangent(k).y } : lerp(point.at, next.at, 1 / 3);
    const c2 = next.isCurve ? { x: next.at.x - tangent(k + 1).x, y: next.at.y - tangent(k + 1).y } : lerp(point.at, next.at, 2 / 3);
    return { kind: "cubic", c1, c2, to: next.at };
  });
  return { start: points[0].at, outline };
}
