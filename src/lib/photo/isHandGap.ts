import type { PhotoPose } from "@/types/photo";

/** How far (shares of the shoulder-to-hip span) a hand reaches above and below its wrist, and the tallest gap two hands make. */
const HAND = { above: 0.3, below: 0.45, tallest: 0.6 };
/** How far (share of the shoulders' width) from the body's middle a wrist may be and its hand still lie in front of the garment. */
const IN_FRONT = 0.55;

/** Whether a break in the clothes (rows `from` to `to`) is a hand held in front of the garment, as clasped hands are, by where the wrists are. */
export function isHandGap(pose: PhotoPose, from: number, to: number): boolean {
  const { shoulderL, shoulderR, hipL, hipR, wristL, wristR } = pose;
  const torso = (hipL.y + hipR.y - shoulderL.y - shoulderR.y) / 2, shoulders = Math.abs(shoulderL.x - shoulderR.x);
  const middle = (hipL.x + hipR.x + shoulderL.x + shoulderR.x) / 4;
  if (to - from > torso * HAND.tallest) return false;
  return [wristL, wristR].some((wrist) =>
    Math.abs(wrist.x - middle) <= Math.max(shoulders, torso * 0.4) * IN_FRONT && wrist.y >= from - torso * HAND.below && wrist.y <= to + torso * HAND.above);
}
