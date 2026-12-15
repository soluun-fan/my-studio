import type { ClothFit } from "@/types/drape";

/**
 * Each fit map's colour scale (plan H1, CLO-style banded key): the value that reads as fully coloured and the band edges the
 * key labels, in the unit the reading is shown in (`toShown` turns a stored value into it: strain and stretch as %, the
 * lock-up limit as % of it, stress in N/m, pressure in Pa). Five bands each. Stress: 100 N/m is where a woven's own lock-up
 * holds it (poplin's weft 2 % × 4 000 N/m = 80 N/m); a jersey tee sits mostly below 15, its tight spots 25 to 60.
 */
export const FIT_MAP_SCALES: Record<keyof ClothFit, { full: number; bands: number[]; toShown: number }> = {
  stretch: { full: 0.1, bands: [0, 2, 4, 6, 8, 10], toShown: 100 },
  strain: { full: 0.1, bands: [0, 2, 4, 6, 8, 10], toShown: 100 },
  limit: { full: 1, bands: [0, 20, 40, 60, 80, 100], toShown: 100 },
  stress: { full: 100, bands: [0, 20, 40, 60, 80, 100], toShown: 1 },
  pressure: { full: 500, bands: [0, 100, 200, 300, 400, 500], toShown: 1 },
};
