import type { Point } from "@/types/pattern";

const lerp = (a: Point, b: Point, t: number): Point => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

/** A cubic from `from` (handles `c1`, `c2`, end `to`) cut at `t` (de Casteljau): both halves as [start, c1, c2, end]. */
export function splitCubic(from: Point, c1: Point, c2: Point, to: Point, t: number): [Point[], Point[]] {
  const [a, b, c] = [lerp(from, c1, t), lerp(c1, c2, t), lerp(c2, to, t)];
  const [ab, bc] = [lerp(a, b, t), lerp(b, c, t)], mid = lerp(ab, bc, t);
  return [[from, a, ab, mid], [mid, bc, c, to]];
}
