import type { GarmentKind } from "@/types/pattern";
import type { Fit } from "@/types/style";

/**
 * Bounds on the garment's width over the shoulders' (`maskFitWidth`) between slim and regular, and regular and oversized,
 * calibrated on the 34 Natural-look eval renders (2026-12-21): tees slim 0.79–0.88, regular 0.93–1.06, oversized 1.41–2.11;
 * dresses slim 0.81–0.90, regular 1.02, oversized 0.97–1.14 (one oversized dress reads regular). Re-check on real photos.
 */
const BOUNDS: Partial<Record<GarmentKind, [number, number]>> = { tee: [0.905, 1.2], dress: [0.93, 1.055] };

/** The fit a measured width means for a top or dress; null for a skirt or trousers (the torso is not theirs) or no width. */
export function fitFromWidth(kind: GarmentKind, ratio: number | null): Fit | null {
  const bounds = BOUNDS[kind];
  if (!bounds || ratio === null) return null;
  return ratio < bounds[0] ? "slim" : ratio < bounds[1] ? "regular" : "oversized";
}
