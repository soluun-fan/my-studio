import type { Pixels, ScanColumn, Swatch } from "@/types/photo";
import { chromaAt } from "./chromaAt";
import { isSwatchColour } from "./isSwatchColour";

/** Below the hem, less than this share of the rows is the garment's colour. */
const ROW_SHARE = 0.5;
/** Rows compared above and below a candidate hem line (share of the photo's height): a hem is a sharp step, shading a slope. */
const WINDOW_SHARE = 0.02;
/** Smallest change in the rows' mean colour (0–255 per channel, straight-line distance) that can be a hem. */
const MIN_STEP = 12;

/**
 * The hem's height (pixels down the sampled picture), measured from pixels rather than the AI's box. In a column (`photoRegions`:
 * between the hips, or down one trouser leg), from its top down, the rows' mean colour changes sharply where the garment ends (shading and folds change it gradually): the first such
 * step from the top below which the rows are no longer the garment's colour (`swatch`) is the hem. Not the strongest: lower
 * down, the gap opening between the thighs is a sharper step than a pale garment's edge on pale legs. The picture's last row
 * when there is none (the garment runs out of the frame).
 */
export function scanHemY({ data, width, height }: Pixels, { x0, x1, top: from }: ScanColumn, swatch: Swatch): number {
  const top = Math.max(0, from);
  const isGarmentRow = (y: number) => {
    let same = 0;
    for (let x = x0; x <= x1; x++) if (isSwatchColour(chromaAt(data, (y * width + x) * 4), swatch)) same++;
    return same / (x1 - x0 + 1) >= ROW_SHARE;
  };

  // Running sums of each row's mean colour, so any window's mean is two lookups.
  const sums = new Float64Array((height + 1) * 3);
  for (let y = 0; y < height; y++) {
    for (let c = 0; c < 3; c++) {
      let total = 0;
      for (let x = x0; x <= x1; x++) total += data[(y * width + x) * 4 + c];
      sums[(y + 1) * 3 + c] = sums[y * 3 + c] + total / (x1 - x0 + 1);
    }
  }
  const windowMean = (from: number, to: number, c: number) => (sums[to * 3 + c] - sums[from * 3 + c]) / (to - from);
  const reach = Math.max(2, Math.round(height * WINDOW_SHARE));
  const steps = new Float64Array(height);
  for (let y = top + reach; y + reach <= height; y++) {
    steps[y] = Math.hypot(...[0, 1, 2].map((c) => windowMean(y, y + reach, c) - windowMean(y - reach, y, c)));
  }
  const isPeak = (y: number) => steps.subarray(Math.max(0, y - reach), y + reach + 1).every((step) => step <= steps[y]);
  for (let y = top + reach; y + reach <= height; y++) {
    if (steps[y] < MIN_STEP || !isPeak(y)) continue;
    let garmentRows = 0;
    for (let below = y; below < y + reach; below++) if (isGarmentRow(below)) garmentRows++;
    if (garmentRows < reach * ROW_SHARE) return y;
  }
  return height - 1;
}
