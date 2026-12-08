import { FIT_EASE, WAISTBAND_FINISHED_CM } from "@/lib/constants";
import type { Fit, GarmentSpec } from "@/types/pattern";

/** Hem width against the hip: slim is a pencil skirt (narrower), the others flare into an A-line. */
const HEM_FLARE_CM: Record<Fit, number> = { slim: -2, regular: 5, oversized: 12 };
const HIP_DEPTH_CM = 20;

export type SkirtBlock = { topQuarter: number; hipQuarter: number; hemQuarter: number; hipDepth: number; length: number };

/** Core drafting numbers (cm) for one quarter of an elastic-waist knit skirt (the waistband is a separate piece). */
export function calcSkirtBlock({ measurements: m, style }: GarmentSpec): SkirtBlock {
  const ease = FIT_EASE[style.fit] / 2;
  const hipQuarter = (m.hip + ease) / 4;
  const length = Math.max(m.length - WAISTBAND_FINISHED_CM, HIP_DEPTH_CM + 8);
  return {
    // The top edge must still pass over the hips, so it never gets much narrower than the hip.
    topQuarter: Math.max((m.waist + ease) / 4, hipQuarter - 1.5),
    hipQuarter,
    hemQuarter: Math.max(hipQuarter + HEM_FLARE_CM[style.fit], 12),
    hipDepth: HIP_DEPTH_CM,
    length,
  };
}
