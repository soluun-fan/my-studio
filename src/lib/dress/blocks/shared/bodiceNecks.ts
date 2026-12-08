import { cornerCurve } from "@/lib/dress/geometry/cornerCurve";
import { rotateAbout } from "@/lib/dress/geometry/rotateAbout";
import { unitVector } from "@/lib/dress/geometry/unitVector";
import type { Dart } from "@/types/dress";
import type { OutlineSegment, Point } from "@/types/pattern";

type BodiceNecksInput = {
  nape: Point;
  backNeckPoint: Point;
  /** Where the back shoulder line goes from the neck point (shoulder point, or the first dart leg). */
  backShoulderTo: Point;
  frontNeckDepth: Point;
  /** Bust dart: legA is the front neck point, legB the far leg on the shoulder. */
  bustDart: Dart;
  frontShoulderPoint: Point;
};

/**
 * ALD p.16/p.18 neck curves (back nape → neck point, front neck point → CF depth). Both leave CB/CF at a right
 * angle and meet the shoulder at a right angle; the front shoulder is taken with the bust dart closed, so the
 * neckline is smooth with the shoulders joined (ALD p.32 rules 1–2). VERIFY: curve depth is our interpolation.
 */
export function bodiceNecks(input: BodiceNecksInput): { back: OutlineSegment; front: OutlineSegment } {
  const { nape, backNeckPoint, backShoulderTo, frontNeckDepth, bustDart, frontShoulderPoint } = input;

  const backShoulder = unitVector(backNeckPoint, backShoulderTo);
  const back = cornerCurve(nape, { x: 1, y: 0 }, backNeckPoint, { x: backShoulder.y, y: -backShoulder.x });

  // Close the bust dart: turn the far leg onto the neck point about the bust point; the shoulder point follows.
  const { apex, legA, legB } = bustDart;
  const closeAngle = Math.atan2(legA.y - apex.y, legA.x - apex.x) - Math.atan2(legB.y - apex.y, legB.x - apex.x);
  const closedShoulderPoint = rotateAbout(frontShoulderPoint, apex, closeAngle);
  const frontShoulder = unitVector(legA, closedShoulderPoint);
  const front = cornerCurve(legA, { x: frontShoulder.y, y: -frontShoulder.x }, frontNeckDepth, { x: 1, y: 0 });

  return { back, front };
}
