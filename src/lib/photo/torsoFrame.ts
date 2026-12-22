import type { PhotoPose } from "@/types/photo";

/** The torso in a photo (its pixels): its middle across, the shoulders' and hip joints' heights, and half the shoulders' width. */
export type TorsoFrame = { middle: number; shoulderY: number; hipY: number; halfShoulders: number; halfHips: number };

/** The torso's frame from the pose; null when the shoulders are not apart or the hips are not below them (lying, turned away). */
export function torsoFrame({ shoulderL, shoulderR, hipL, hipR }: PhotoPose): TorsoFrame | null {
  const halfShoulders = Math.hypot(shoulderL.x - shoulderR.x, shoulderL.y - shoulderR.y) / 2;
  const shoulderY = (shoulderL.y + shoulderR.y) / 2, hipY = (hipL.y + hipR.y) / 2;
  if (halfShoulders < 4 || hipY - shoulderY < 2 * halfShoulders * 0.6) return null;
  const middle = (shoulderL.x + shoulderR.x + hipL.x + hipR.x) / 4;
  return { middle, shoulderY, hipY, halfShoulders, halfHips: Math.max(Math.abs(hipL.x - hipR.x) / 2, halfShoulders * 0.6) };
}
