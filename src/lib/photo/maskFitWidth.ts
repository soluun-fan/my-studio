import type { ClothesMask, FitWidth, PhotoPoint, PhotoPose } from "@/types/photo";
import { figureRun } from "./figureRun";

/** The rows the width is taken at: from here to here down from the shoulders to the hip joints (the waist, below the bust). */
const ROWS = { from: 0.45, to: 0.65, count: 7 };
/** An arm this near the body's middle (share of the shoulders' width) lies in front of the garment: that side cannot be measured. */
const IN_FRONT = 0.36;
/** Half an arm in its sleeve (share of the shoulders' width): cloth from here outwards is the sleeve, not the body. */
const ARM_HALF = 0.13;
/** How sure the pose model must be that an elbow and wrist are seen before their arm counts. */
const SEEN = 0.5;

/** Where an arm (shoulder, elbow, wrist) crosses a row, as distances from the body's middle towards its own side. */
const crossings = (arm: PhotoPoint[], y: number, middle: number, side: number) => [0, 1].flatMap((bone) => {
  const [from, to] = [arm[bone], arm[bone + 1]];
  if (from.visibility < SEEN || to.visibility < SEEN) return [];
  if ((y - from.y) * (y - to.y) > 0 || from.y === to.y) return [];
  return [(from.x + ((to.x - from.x) * (y - from.y)) / (to.y - from.y) - middle) * side];
});

/**
 * How wide the garment is round the body, without its sleeves: the clothes across the waist over the shoulders' width (`pose` in the
 * mask's pixels), the median of a few rows. Cloth beyond an arm's inner edge is the sleeve's (2026-12-22: hands on hips made every
 * deel "oversized"); a side with the arm in front of it, or
 * its sleeve against it, takes the other side's width; with both sleeves against it the width is only a least one. Null when the torso's middle is not clothes
 * (a skirt, trousers, a crop top), when both arms are in front, or when the shoulders are not apart.
 */
export function maskFitWidth(mask: ClothesMask, pose: PhotoPose): FitWidth | null {
  const { shoulderL, shoulderR, elbowL, elbowR, wristL, wristR, hipL, hipR } = pose;
  const shoulders = Math.hypot(shoulderL.x - shoulderR.x, shoulderL.y - shoulderR.y);
  if (shoulders < 1) return null;
  const top = { x: (shoulderL.x + shoulderR.x) / 2, y: (shoulderL.y + shoulderR.y) / 2 }, hip = { x: (hipL.x + hipR.x) / 2, y: (hipL.y + hipR.y) / 2 };
  const towardsL = Math.sign(shoulderL.x - shoulderR.x) || 1;
  const widths: FitWidth[] = [];
  for (let k = 0; k < ROWS.count; k++) {
    const down = ROWS.from + ((ROWS.to - ROWS.from) * k) / (ROWS.count - 1);
    const y = Math.round(top.y + (hip.y - top.y) * down), middle = top.x + (hip.x - top.x) * down, centre = Math.round(middle);
    if (y < 0 || y >= mask.height || centre < 0 || centre >= mask.width || !mask.isClothes[y * mask.width + centre]) continue;
    const run = figureRun({ ...mask, isFigure: mask.isClothes }, y, centre, centre)!;
    const half = (arm: PhotoPoint[], side: number) => {
      const edge = side > 0 ? run.x1 - middle : middle - run.x0;
      const arms = crossings(arm, y, middle, side);
      if (arms.some((at) => at < shoulders * IN_FRONT && at < edge)) return null;
      const inner = Math.min(...arms.map((at) => at - shoulders * ARM_HALF));
      return { width: Math.min(edge, inner), isAtLeast: inner < edge };
    };
    const sides = [half([shoulderL, elbowL, wristL], towardsL), half([shoulderR, elbowR, wristR], -towardsL)].filter((side) => side !== null);
    // A side where the garment's own edge is seen is worth more than one where the sleeve hides it.
    const seen = sides.filter((side) => !side.isAtLeast), used = seen.length ? seen : sides;
    if (used.length) widths.push({ ratio: ((used.reduce((sum, { width }) => sum + width, 0) / used.length) * 2) / shoulders, isAtLeast: !seen.length });
  }
  return widths.length ? widths.sort((a, b) => a.ratio - b.ratio)[Math.floor(widths.length / 2)] : null;
}
