import type { Point } from "@/types/pattern";

const reflect = (p: Point, a: Point, b: Point): Point => {
  const d = { x: b.x - a.x, y: b.y - a.y }, len2 = d.x * d.x + d.y * d.y;
  const t = ((p.x - a.x) * d.x + (p.y - a.y) * d.y) / len2;
  return { x: 2 * (a.x + d.x * t) - p.x, y: 2 * (a.y + d.y * t) - p.y };
};

/**
 * ALD p.32 trueing rule 4 (bodice-block.md §4): the point of the "V" the seam line makes across a dart's mouth, so the seam is
 * straight when the dart is closed. `pressedTo` is the mouth on the side the dart is pressed to, `seamAway` a point on the seam
 * beside that mouth (the direction the seam runs away from the dart). The dart's extra cloth folds over onto that side, mirrored
 * across the pressed-to leg (apex → `pressedTo`): the point is where the dart's centre line meets the seam mirrored back across
 * that leg, so the folded edge lies on the seam. Null when the two do not meet in front of the apex.
 */
export function dartMouthPeak(apex: Point, pressedTo: Point, other: Point, seamAway: Point): Point | null {
  const middle = { x: (pressedTo.x + other.x) / 2, y: (pressedTo.y + other.y) / 2 };
  const mirrored = reflect(seamAway, apex, pressedTo);
  const centre = { x: middle.x - apex.x, y: middle.y - apex.y };
  const seam = { x: mirrored.x - pressedTo.x, y: mirrored.y - pressedTo.y };
  const cross = centre.x * seam.y - centre.y * seam.x;
  if (Math.abs(cross) < 1e-12) return null;
  const t = ((pressedTo.x - apex.x) * seam.y - (pressedTo.y - apex.y) * seam.x) / cross;
  return t > 0.5 ? { x: apex.x + centre.x * t, y: apex.y + centre.y * t } : null;
}
