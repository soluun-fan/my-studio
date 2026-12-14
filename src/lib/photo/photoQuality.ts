import type { PhotoPose, QualityReason } from "@/types/photo";

/** How sure the pose model must be of the shoulders and hips; how far (degrees) the body may lean; the narrowest a front view's shoulders may look beside its torso. */
const SEEN = 0.5;
const MOST_LEAN_DEG = 12;
const LEAST_SHOULDER_SHARE = 0.45;

/** Why lengths cannot be measured on this person, or null when they can: shoulders and hips seen, standing upright, facing the camera. */
export function photoQuality(pose: PhotoPose): QualityReason | null {
  const { shoulderL, shoulderR, hipL, hipR } = pose;
  if ([shoulderL, shoulderR, hipL, hipR].some((point) => point.visibility < SEEN)) return "unseen_body";
  const shoulder = { x: (shoulderL.x + shoulderR.x) / 2, y: (shoulderL.y + shoulderR.y) / 2 };
  const hip = { x: (hipL.x + hipR.x) / 2, y: (hipL.y + hipR.y) / 2 };
  const torso = Math.hypot(hip.x - shoulder.x, hip.y - shoulder.y);
  if (hip.y <= shoulder.y || (Math.atan2(Math.abs(hip.x - shoulder.x), hip.y - shoulder.y) * 180) / Math.PI > MOST_LEAN_DEG) return "leaning";
  if (Math.hypot(shoulderL.x - shoulderR.x, shoulderL.y - shoulderR.y) / torso < LEAST_SHOULDER_SHARE) return "turned";
  return null;
}
