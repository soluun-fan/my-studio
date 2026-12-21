import type { ClothesMask, PhotoPose } from "@/types/photo";

/** Where the width is taken: this share of the way from the shoulders down to the hip joints (the waist, below the bust). */
const AT = 0.5;

/**
 * How wide the garment is round the body: the clothes mask's unbroken width across the row at the waist, through the torso's
 * centre, over the shoulders' width (`pose` in the mask's pixels). Sleeves hanging close count with the body, as they do on an
 * oversized tee. Null when the torso's centre is not clothes (a skirt, trousers, a crop top) or the shoulders are not apart.
 */
export function maskFitWidth({ isClothes, width, height }: ClothesMask, pose: PhotoPose): number | null {
  const shoulders = Math.hypot(pose.shoulderL.x - pose.shoulderR.x, pose.shoulderL.y - pose.shoulderR.y);
  const shoulderY = (pose.shoulderL.y + pose.shoulderR.y) / 2, hipY = (pose.hipL.y + pose.hipR.y) / 2;
  const y = Math.round(shoulderY + (hipY - shoulderY) * AT);
  const centre = Math.round((pose.shoulderL.x + pose.shoulderR.x + pose.hipL.x + pose.hipR.x) / 4);
  if (shoulders < 1 || y < 0 || y >= height || centre < 0 || centre >= width) return null;
  const at = (x: number) => isClothes[y * width + x] === 1;
  if (!at(centre)) return null;
  let left = centre, right = centre;
  while (left > 0 && at(left - 1)) left--;
  while (right < width - 1 && at(right + 1)) right++;
  return (right - left) / shoulders;
}
