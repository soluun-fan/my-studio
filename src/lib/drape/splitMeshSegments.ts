import type { Point } from "@/types/pattern";

/** A constraint may end on another line: split it at every existing point so the triangulator sees no T junction. */
export function splitMeshSegments(points: Point[], segments: [number, number][]): [number, number][] {
  const result = new Map<string, [number, number]>();
  for (const [from, to] of segments) {
    const a = points[from], b = points[to], dx = b.x - a.x, dy = b.y - a.y;
    const lengthSquared = dx * dx + dy * dy;
    if (lengthSquared < 1e-18) continue;
    const on = points.flatMap((point, index) => {
      const t = ((point.x - a.x) * dx + (point.y - a.y) * dy) / lengthSquared;
      const distance = Math.hypot(point.x - a.x - t * dx, point.y - a.y - t * dy);
      return t >= -1e-9 && t <= 1 + 1e-9 && distance < 1e-9 ? [{ index, t }] : [];
    }).sort((one, other) => one.t - other.t);
    for (let k = 1; k < on.length; k++) {
      const a = on[k - 1].index, b = on[k].index;
      result.set(a < b ? `${a},${b}` : `${b},${a}`, [a, b]);
    }
  }
  return [...result.values()];
}
