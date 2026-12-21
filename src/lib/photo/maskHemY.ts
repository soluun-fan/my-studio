import type { ClothesMask, ScanColumn } from "@/types/photo";

/** A row is the garment when at least this share of the column's pixels are clothes. */
const ROW_SHARE = 0.5;
/** Rows (share of the picture's height) that must be free of clothes below the hem: a fold's shadow or a hand is a short gap. */
const GAP_SHARE = 0.02;

/**
 * The hem's height (pixels down the sampled picture) from the clothes mask: in a column (`photoRegions`), from its top down, the
 * first row below which the column stays clear of clothes for a little while. Works on prints and on garments the colour of the
 * background, which the colour scan cannot follow. The picture's last row when the clothes run out of the frame.
 */
export function maskHemY({ isClothes, width, height }: ClothesMask, { x0, x1, top }: ScanColumn): number {
  const isGarmentRow = (y: number) => {
    let clothes = 0;
    for (let x = x0; x <= x1; x++) clothes += isClothes[y * width + x];
    return clothes / (x1 - x0 + 1) >= ROW_SHARE;
  };
  const gap = Math.max(2, Math.round(height * GAP_SHARE));
  let clear = 0;
  for (let y = Math.max(0, top); y < height; y++) {
    if (isGarmentRow(y)) clear = 0;
    else if (++clear >= gap) return y - gap + 1;
  }
  return height - 1;
}
