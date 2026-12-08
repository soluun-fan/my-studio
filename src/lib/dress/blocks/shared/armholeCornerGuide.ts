import type { Point } from "@/types/pattern";

/**
 * ALD p.16/p.18 armhole guide: the point `offset` mm from a scye-line corner, on the 45° bisector
 * pointing up into the armhole. `side` is +1 when the armhole lies to the right of the corner (back), −1 (front).
 */
export function armholeCornerGuide(corner: Point, offset: number, side: 1 | -1): Point {
  return { x: corner.x + side * offset * Math.SQRT1_2, y: corner.y - offset * Math.SQRT1_2 };
}
