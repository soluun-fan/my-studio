import { smoothCurve } from "@/lib/dress/geometry/smoothCurve";
import { unitVector } from "@/lib/dress/geometry/unitVector";
import type { OutlineSegment, Point } from "@/types/pattern";

type BodiceArmholeInput = {
  /** Back shoulder point → (pitch, guides) → side seam point. */
  backPoints: Point[];
  /** Side seam point → (guides, pitch) → front shoulder point. */
  frontPoints: Point[];
  /** The point the back shoulder line comes from (the neck end, or the dart leg nearest the armhole). */
  backShoulderFrom: Point;
  /** The point the front shoulder line comes from. */
  frontShoulderFrom: Point;
};

/**
 * ALD p.16/p.18 armhole: one smooth curve through the given points. It meets both shoulder lines at a right
 * angle and the side seam horizontally, so it reads as one curve when the seams are joined (ALD p.32 rules 1–2).
 * VERIFY(ALD p.16/p.18): the curve shape between the given points is our interpolation.
 */
export function bodiceArmhole(input: BodiceArmholeInput): { back: OutlineSegment[]; front: OutlineSegment[] } {
  const backShoulderPoint = input.backPoints[0];
  const frontShoulderPoint = input.frontPoints[input.frontPoints.length - 1];
  const backShoulder = unitVector(input.backShoulderFrom, backShoulderPoint);
  const frontShoulder = unitVector(input.frontShoulderFrom, frontShoulderPoint);
  const towardFront = { x: 1, y: 0 };

  return {
    back: smoothCurve(input.backPoints, { x: -backShoulder.y, y: backShoulder.x }, towardFront),
    front: smoothCurve(input.frontPoints, towardFront, { x: -frontShoulder.y, y: frontShoulder.x }),
  };
}
