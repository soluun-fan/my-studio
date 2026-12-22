import type { PhotoPose } from "@/types/photo";

/** How far (shares of the shoulder-to-hip span) a hand reaches above and below its wrist, and the tallest gap two hands make. */
const HAND = { above: 0.3, below: 0.45, tallest: 0.6 };
/**
 * How far (share of the shoulders' width) from the body's middle the wrists are when a hand lies in front of the garment: both of
 * clasped hands, or one hand well across. Arms hanging at the sides are further out (0.5 and more).
 */
const IN_FRONT = { both: 0.46, one: 0.3 };

/** Whether a break in the clothes (rows `from` to `to`) is a hand held in front of the garment, as clasped hands are, by where the wrists are. */
export function isHandGap(pose: PhotoPose, from: number, to: number): boolean {
  const { shoulderL, shoulderR, hipL, hipR, wristL, wristR } = pose;
  const torso = (hipL.y + hipR.y - shoulderL.y - shoulderR.y) / 2, shoulders = Math.abs(shoulderL.x - shoulderR.x);
  const middle = (hipL.x + hipR.x + shoulderL.x + shoulderR.x) / 4;
  if (to - from > torso * HAND.tallest) return false;
  const reach = Math.max(shoulders, torso * 0.4);
  const near = [wristL, wristR].filter((wrist) => wrist.y >= from - torso * HAND.below && wrist.y <= to + torso * HAND.above).map((wrist) => Math.abs(wrist.x - middle) / reach);
  return near.some((off) => off <= IN_FRONT.one) || (near.length === 2 && near.every((off) => off <= IN_FRONT.both));
}
