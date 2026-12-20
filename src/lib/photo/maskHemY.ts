import { GARMENT_MASK } from "./garmentMaskValues";
import type { GarmentMask, ScanColumn } from "@/types/photo";

/** A row is the garment when at least this share of the column's pixels are clothes in the mask. */
const ROW_SHARE = 0.5;
/** Rows (share of the picture's height) the clothes may be broken for and still be one garment: a deep fold the segmenter misread. */
const GAP_SHARE = 0.015;

/**
 * The hem's height (rows down the sampled picture) from the clothes mask (`segmentGarment`): in a column (`photoRegions`), the
 * clothes that start at its top run down to the hem. Works on prints, which the colour cannot follow. The picture's last row
 * when the clothes run out of the frame; null when the column's top is not clothes (the segmenter missed the garment).
 * It cannot tell one garment from the next (a top over trousers runs on to the trousers' hem): `scanPhoto` decides when to trust it.
 */
export function maskHemY({ width, height, pixels }: GarmentMask, { x0, x1, top: from }: ScanColumn): number | null {
  const top = Math.max(0, from);
  const isGarmentRow = (y: number) => {
    let clothes = 0;
    for (let x = x0; x <= x1; x++) if (pixels[y * width + x] === GARMENT_MASK.garment) clothes++;
    return clothes / (x1 - x0 + 1) >= ROW_SHARE;
  };
  if (top >= height || !isGarmentRow(top)) return null;
  const gap = Math.max(1, Math.round(height * GAP_SHARE));
  let last = top;
  for (let y = top + 1; y < height && y - last <= gap; y++) if (isGarmentRow(y)) last = y;
  return last >= height - 1 - gap ? height - 1 : last + 1;
}
