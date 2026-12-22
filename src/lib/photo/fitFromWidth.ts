import type { GarmentKind } from "@/types/pattern";
import type { FitWidth } from "@/types/photo";
import type { Fit } from "@/types/style";

/**
 * What a garment's width over the shoulders' (`maskFitWidth`, sleeves left out) means, from narrow to wide: under the first bound
 * slim, over the last oversized; between two bounds the photo alone cannot tell two neighbouring fits apart. Calibrated on 31 real
 * photos and the 34 Natural-look renders (2026-12-22): tees slim 0.69–0.97, regular 0.89–1.05, oversized 0.98–1.46; dresses slim
 * 0.70–0.93, regular 1.00–1.03, oversized 0.99–1.17.
 */
const BOUNDS: Partial<Record<GarmentKind, { slim: number; middle: number; oversized: number }>> = {
  tee: { slim: 0.88, middle: 0.98, oversized: 1.06 },
  dress: { slim: 0.94, middle: 0.98, oversized: 1.05 },
};

const ORDER: Fit[] = ["slim", "regular", "oversized"];

/**
 * The fit a measured width means for a top or dress; between two fits the reader's own answer (`read`) decides, if it is one of
 * them, and also when the width is only a least one and the reader saw a looser garment. Null for a skirt or trousers (the torso
 * is not theirs) or no width.
 */
export function fitFromWidth(kind: GarmentKind, width: FitWidth | null, read?: Fit): Fit | null {
  const bounds = BOUNDS[kind];
  if (!bounds || width === null) return null;
  const { ratio, isAtLeast } = width;
  const between = ratio < bounds.middle ? (read === "slim" ? "slim" : "regular") : read === "oversized" ? "oversized" : "regular";
  const fit = ratio < bounds.slim ? "slim" : ratio >= bounds.oversized ? "oversized" : between;
  if (!isAtLeast) return fit;
  if (!read) return fit === "oversized" ? fit : null;
  return ORDER[Math.max(ORDER.indexOf(fit), ORDER.indexOf(read))];
}
