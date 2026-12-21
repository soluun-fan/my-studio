import type { Point } from "@/types/pattern";

/** Points of a half piece turned over its centre fold (x → −x): the other half, same order. */
export function mirrored(points: Point[]): Point[] {
  return points.map(({ x, y }) => ({ x: -x, y }));
}
