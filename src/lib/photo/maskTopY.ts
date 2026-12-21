import type { ClothesMask, PhotoPose } from "@/types/photo";

/** A row is the garment when at least this share of the columns between the hips are clothes. */
const ROW_SHARE = 0.5;
/** Clothes starting above this share of the way from the shoulders to the hip joints belong to a top worn over the waistband. */
const TOP_WORN_OVER = 0.4;
/** Looked for down to this share of the shoulder-to-hip span below the shoulders (a little past the hip joints). */
const LOWEST = 1.3;

/**
 * Where a skirt's or trousers' waistband top lies (pixels down the mask, `pose` in its pixels): the first row from the shoulders
 * down, between the hips, that is mostly clothes. Null when clothes start up at the shoulders (a top covers the band, so where
 * the band is cannot be seen) or none are found by the hips: the studio then measures from the waist, as before.
 */
export function maskTopY({ isClothes, width, height }: ClothesMask, pose: PhotoPose): number | null {
  const shoulderY = (pose.shoulderL.y + pose.shoulderR.y) / 2, hipY = (pose.hipL.y + pose.hipR.y) / 2, torso = hipY - shoulderY;
  const hipLeft = Math.min(pose.hipL.x, pose.hipR.x), hipRight = Math.max(pose.hipL.x, pose.hipR.x);
  const x0 = Math.max(0, Math.round(hipLeft)), x1 = Math.min(width - 1, Math.round(hipRight));
  if (torso <= 0 || x1 <= x0) return null;
  const last = Math.min(height - 1, Math.round(shoulderY + torso * LOWEST));
  for (let y = Math.max(0, Math.round(shoulderY)); y <= last; y++) {
    let clothes = 0;
    for (let x = x0; x <= x1; x++) clothes += isClothes[y * width + x];
    if (clothes / (x1 - x0 + 1) < ROW_SHARE) continue;
    return y < shoulderY + torso * TOP_WORN_OVER ? null : y;
  }
  return null;
}
