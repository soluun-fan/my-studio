import type { ClothesMask, PhotoPose, ScanColumn } from "@/types/photo";
import { figureRun } from "./figureRun";
import { isHandGap } from "./isHandGap";

/** A row is the garment when at least this share of the column's pixels are clothes. */
const ROW_SHARE = 0.5;
/** Or, across the whole person, this share: a slit, or a patch the segmenter missed, leaves the rest of the row clothes. */
const FIGURE_SHARE = 0.35;
/** Such a row must also be this wide beside the garment above it: the legs and boots under a hem are narrower. */
const KEEPS_WIDTH = 0.7;
/** From this far below the hip joints and the wrists (shoulder-to-hip spans), where no sleeve hangs beside it any more, a one-piece garment suddenly this much narrower than a few rows (share of the picture's height) above has ended: boots the mask takes for clothes. */
const BELOW_ARMS = 0.35;
const LEGS_WIDTH = 0.6;
const LEGS_ROWS = 0.06;
/** Rows (share of the picture's height) that must be free of clothes below the hem: a fold's shadow is a shorter gap. */
const GAP_SHARE = 0.02;

const belowArms = ({ shoulderL, shoulderR, hipL, hipR, wristL, wristR }: PhotoPose) => {
  const hipY = (hipL.y + hipR.y) / 2, torso = hipY - (shoulderL.y + shoulderR.y) / 2;
  return Math.max(hipY, wristL.y, wristR.y) + torso * BELOW_ARMS;
};

/** Who wears the garment (`pose`, in the mask's pixels), and whether it is one piece to its hem (a dress, a deel, a skirt), not a top that may show the waist. */
export type HemWearer = { pose: PhotoPose; isOnePiece: boolean };

/**
 * The hem's height (pixels down the sampled picture) from the clothes mask: in a column (`photoRegions`), from its top down, the
 * first row below which the column stays clear of clothes. Works on prints and on garments the colour of the background, which
 * the colour scan cannot follow. With a `wearer`, hands held in front do not end the garment, and a one-piece garment that goes on
 * as wide below a break (a slit, a hole in the mask) is followed down (2026-12-22: ankle-length deels were cut to 45 cm at the
 * clasped hands). The picture's last row when the clothes run out of the frame.
 */
export function maskHemY(mask: ClothesMask, { x0, x1, top }: ScanColumn, wearer?: HemWearer): number {
  const { isClothes, width, height } = mask;
  const gap = Math.max(2, Math.round(height * GAP_SHARE));
  const legsFrom = wearer?.isOnePiece ? belowArms(wearer.pose) : Infinity;
  const widths = new Float64Array(height), back = Math.round(height * LEGS_ROWS);
  let widthAbove = 0, narrow = 0;
  const rowOf = (y: number) => {
    let clothes = 0;
    for (let x = x0; x <= x1; x++) clothes += isClothes[y * width + x];
    const run = wearer ? figureRun(mask, y, x0 - (x1 - x0), x1 + (x1 - x0)) : null, runWidth = run ? run.x1 - run.x0 + 1 : 0;
    const isWide = run !== null && run.clothes >= FIGURE_SHARE && runWidth >= widthAbove * KEEPS_WIDTH;
    return { isGarment: clothes / (x1 - x0 + 1) >= ROW_SHARE || isWide, isWide, runWidth, clothesWidth: run ? Math.round(runWidth * run.clothes) : 0 };
  };
  let hem = -1;
  for (let y = Math.max(0, top); y < height; y++) {
    const { isGarment, isWide, runWidth, clothesWidth } = rowOf(y);
    widths[y] = clothesWidth;
    // Clothes that go on, but suddenly narrow, for as long as a gap would be: the garment ended where the narrowing began.
    narrow = hem < 0 && isGarment && y > legsFrom && clothesWidth && clothesWidth < widths[y - back] * LEGS_WIDTH ? narrow + 1 : 0;
    if (narrow >= gap) return y - narrow + 1;
    const isBroken = hem >= 0 && y - hem >= gap;
    if (!wearer && isBroken) return hem;
    if (!isGarment) { if (hem < 0) hem = y; continue; }
    // Clothes again below a break: the same garment only as wide as before (boots are not), and for a top only behind a hand.
    if (isBroken && wearer && !(isWide && (wearer.isOnePiece || isHandGap(wearer.pose, hem, y)))) {
      if (wearer.isOnePiece) continue;
      return hem;
    }
    hem = -1;
    if (runWidth) widthAbove = widthAbove ? widthAbove * 0.8 + runWidth * 0.2 : runWidth;
  }
  return hem < 0 || height - hem < gap ? height - 1 : hem;
}
