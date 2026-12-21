import type { ClothesMask, Pixels, PhotoPose } from "@/types/photo";

/** Where a top's hem is looked for, in shoulder-to-hip spans below the shoulders: from under the bust to the lower thigh. */
const REACH = { from: 0.45, to: 1.75 };
/** Rows compared just above and below a line, and further below it, in shoulder-to-hip spans: the change must last, as a print's does not. */
const NEAR = 0.1;
const FAR = 0.35;
/** Half the width of the strip compared (share of the hips' width). */
const HALF = 0.6;
/** Smallest change of colour (0–255 per channel, straight-line distance) between a top and what is worn under it. */
const MIN_CHANGE = 26;
/** It must also be this many times the changes across the chest and waist, which are the top's own print and folds. */
const OVER_OWN = 1.25;
/** The first line this near the strongest change is the hem. */
const FIRST = 0.9;
/** How near (shoulder-to-hip spans) the reader's box must end: hosted readers place a top's hem within 0.1 of it (2026-12-22). */
const NEAR_BOX = 0.25;
/** A strip's rows need this many clothes pixels to have a colour. */
const MIN_PIXELS = 12;

/**
 * Where a top ends over the trousers or skirt worn with it (pixels down the sampled picture): the clothes mask runs on into them,
 * so it is the line where the clothes' colour changes most and stays changed below. Null when it does not change (a long tee, a
 * dress, bare legs): the mask's own end is then the hem. With the reader's box (`boxBottom`) only a line near its bottom counts: a
 * chest print's edge is as sharp as a hem. `pose` and `boxBottom` in the picture's pixels.
 */
export function topHemY({ data, width, height }: Pixels, { isClothes }: ClothesMask, pose: PhotoPose, boxBottom?: number): number | null {
  const shoulderY = (pose.shoulderL.y + pose.shoulderR.y) / 2, hipY = (pose.hipL.y + pose.hipR.y) / 2, torso = hipY - shoulderY;
  if (torso <= 0) return null;
  const middle = (pose.hipL.x + pose.hipR.x) / 2, half = Math.max(3, Math.abs(pose.hipL.x - pose.hipR.x) * HALF);
  const x0 = Math.max(0, Math.round(middle - half)), x1 = Math.min(width - 1, Math.round(middle + half));
  // Running sums of the clothes' colour down the strip, so any rows' mean is two lookups.
  const sums = new Float64Array((height + 1) * 4);
  for (let y = 0; y < height; y++) {
    for (let c = 0; c < 4; c++) sums[(y + 1) * 4 + c] = sums[y * 4 + c];
    for (let x = x0; x <= x1; x++) {
      if (!isClothes[y * width + x]) continue;
      for (let c = 0; c < 3; c++) sums[(y + 1) * 4 + c] += data[(y * width + x) * 4 + c];
      sums[(y + 1) * 4 + 3]++;
    }
  }
  const colourOf = (from: number, to: number) => {
    const a = Math.max(0, Math.round(from)) * 4, b = Math.min(height, Math.round(to)) * 4, count = sums[b + 3] - sums[a + 3];
    return count < MIN_PIXELS ? null : [0, 1, 2].map((c) => (sums[b + c] - sums[a + c]) / count);
  };
  const apart = (one: number[] | null, other: number[] | null) => (one && other ? Math.hypot(...one.map((value, c) => value - other[c])) : 0);
  const changeAt = (y: number) => Math.min(
    apart(colourOf(y - NEAR * torso, y), colourOf(y, y + NEAR * torso)),
    apart(colourOf(y - FAR * torso, y), colourOf(y + NEAR * torso, y + FAR * torso)),
  );
  const rows = (from: number, to: number) => Array.from({ length: Math.max(0, Math.floor(to) - Math.round(from) + 1) }, (_, k) => Math.round(from) + k);
  const first = shoulderY + torso * REACH.from;
  const own = Math.max(0, ...rows(shoulderY + torso * NEAR * 2, first - torso * NEAR).map(changeAt));
  const found = rows(first, Math.min(height - NEAR * torso, shoulderY + torso * REACH.to)).map((y) => ({ y, change: changeAt(y) }));
  const near = boxBottom === undefined ? found : found.filter(({ y }) => Math.abs(y - boxBottom) <= torso * NEAR_BOX);
  const most = Math.max(0, ...near.map(({ change }) => change));
  if (most < MIN_CHANGE || (boxBottom === undefined && most < own * OVER_OWN)) return null;
  // The first peak: the change grows until the line is reached, then falls.
  return near.find(({ change }, k) => change >= most * FIRST && change >= (near[k + 1]?.change ?? 0))?.y ?? null;
}
