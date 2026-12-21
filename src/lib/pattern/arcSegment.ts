import type { OutlineSegment, Point } from "@/types/pattern";

/** A circular arc as one cubic (exact enough under 90°): centre, radius, from and to angles (0 = straight down, toward +x). */
export function arcSegment(centre: Point, radius: number, from: number, to: number): OutlineSegment {
  const at = (angle: number) => ({ x: centre.x + radius * Math.sin(angle), y: centre.y + radius * Math.cos(angle) });
  const handle = (4 / 3) * Math.tan((to - from) / 4) * radius;
  const [start, end] = [at(from), at(to)];
  return {
    kind: "cubic",
    c1: { x: start.x + handle * Math.cos(from), y: start.y - handle * Math.sin(from) },
    c2: { x: end.x - handle * Math.cos(to), y: end.y + handle * Math.sin(to) },
    to: end,
  };
}
