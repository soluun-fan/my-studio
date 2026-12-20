import type { GarmentMask, GarmentShape, PhotoPose } from "@/types/photo";
import { GARMENT_MASK } from "./garmentMaskValues";

/**
 * Rows the widths are taken at, as shares of the way from the shoulder line to the hip joints: the chest is the narrowest row in
 * `CHEST_SPAN` (below the underarm, where a sleeve no longer touches the body: at 0.3 a short sleeve doubled it, Natural-look
 * renders 2026-12-20), the natural waist at `WAIST_AT`.
 */
const CHEST_SPAN = [0.35, 0.55] as const, WAIST_AT = 0.62;
/** The hem's width is taken this share of the torso above the hem, clear of a curved or flared edge. */
const ABOVE_HEM = 0.06;
/** Rows (share of the torso) the neckline is looked for below the shoulder line, and above it for the edge of the neck. */
const NECK_BELOW = 0.6, NECK_ABOVE = 0.2;
/** Columns either side of the centre averaged for the neckline's depth (share of the shoulder width). */
const NECK_HALF = 0.04;

const isGarment = ({ width, pixels }: GarmentMask, x: number, y: number) => pixels[y * width + x] === GARMENT_MASK.garment;

/** The width (pixels) of the clothes running through `x` along row `y`; null when `x` is not clothes there. */
function runWidth(mask: GarmentMask, x: number, y: number): number | null {
  const row = Math.round(y), at = Math.round(x);
  if (row < 0 || row >= mask.height || at < 0 || at >= mask.width || !isGarment(mask, at, row)) return null;
  let left = at, right = at;
  while (left > 0 && isGarment(mask, left - 1, row)) left--;
  while (right < mask.width - 1 && isGarment(mask, right + 1, row)) right++;
  return right - left + 1;
}

/** The first clothes row going down from `from` in column `x`, before `to`; null when there is none. */
function firstGarmentRow(mask: GarmentMask, x: number, from: number, to: number): number | null {
  for (let y = Math.max(0, Math.round(from)); y < Math.min(mask.height, Math.round(to)); y++) if (isGarment(mask, Math.round(x), y)) return y;
  return null;
}

/**
 * The garment's widths and neckline from the clothes mask (`segmentGarment`), measured against the person's pose (in the mask's
 * pixels) and given as body proportions (`GarmentShape`). `hemY`: the hem row found by `scanPhoto`, if any. The widths run
 * through the body's centre line, so a sleeve or arm touching the side is counted in: calibration is on renders (§7.4).
 */
export function garmentShape(mask: GarmentMask, pose: PhotoPose, hemY: number | null): GarmentShape {
  const shoulder = { x: (pose.shoulderL.x + pose.shoulderR.x) / 2, y: (pose.shoulderL.y + pose.shoulderR.y) / 2 };
  const hip = { x: (pose.hipL.x + pose.hipR.x) / 2, y: (pose.hipL.y + pose.hipR.y) / 2 };
  const shoulderWidth = Math.hypot(pose.shoulderL.x - pose.shoulderR.x, pose.shoulderL.y - pose.shoulderR.y), torso = hip.y - shoulder.y;
  if (shoulderWidth <= 0 || torso <= 0) return { chest: null, waist: null, hem: null, neckDepth: null, neckWidth: null };
  const centreAt = (y: number) => shoulder.x + ((hip.x - shoulder.x) * (y - shoulder.y)) / torso;
  const widthAt = (y: number) => {
    const run = runWidth(mask, centreAt(y), y);
    return run === null ? null : run / shoulderWidth;
  };
  const narrowest = ([from, to]: number[]) => {
    const widths: number[] = [];
    for (let y = Math.round(from); y <= Math.round(to); y++) {
      const width = widthAt(y);
      if (width !== null) widths.push(width);
    }
    return widths.length ? Math.min(...widths) : null;
  };
  const neckTop = shoulder.y - torso * NECK_ABOVE, neckBottom = shoulder.y + torso * NECK_BELOW;
  const half = Math.max(1, Math.round(shoulderWidth * NECK_HALF));
  const tops = [-half, 0, half].map((dx) => firstGarmentRow(mask, shoulder.x + dx, neckTop, neckBottom));
  const isOpen = tops.every((y): y is number => y !== null) && tops.some((y) => y > neckTop + 1);
  const neckRow = isOpen ? tops.reduce((sum, y) => sum + y, 0) / tops.length : null;
  // The neckline's width: the gap in the clothes round the centre, a little below the shoulder line (or at the neckline, if higher).
  const gapRow = neckRow === null ? null : Math.round(Math.min(neckRow, shoulder.y + torso * 0.03) - 1);
  let gap: number | null = null;
  if (gapRow !== null && gapRow >= 0 && !isGarment(mask, Math.round(shoulder.x), gapRow)) {
    let left = Math.round(shoulder.x), right = left;
    while (left > 0 && !isGarment(mask, left - 1, gapRow)) left--;
    while (right < mask.width - 1 && !isGarment(mask, right + 1, gapRow)) right++;
    gap = left > 0 && right < mask.width - 1 ? (right - left + 1) / shoulderWidth : null;
  }
  return {
    chest: narrowest(CHEST_SPAN.map((share) => shoulder.y + torso * share)),
    waist: widthAt(shoulder.y + torso * WAIST_AT),
    hem: hemY === null ? null : widthAt(hemY - torso * ABOVE_HEM),
    neckDepth: neckRow === null ? null : (neckRow - shoulder.y) / torso,
    neckWidth: gap,
  };
}
