import { FIT_EASE, WAISTBAND_FINISHED_CM } from "@/lib/constants";
import type { Fit, GarmentSpec } from "@/types/pattern";

/** Leg opening width at the hem as a share of the hip. */
const LEG_HEM_RATIO: Record<Fit, number> = { slim: 0.23, regular: 0.26, oversized: 0.32 };

export type PantsBlock = {
  /** Leg width at the hip line, front and back (cm). */
  frontWidth: number;
  backWidth: number;
  /** How far the crotch point sits past the centre line, front and back. */
  frontExtension: number;
  backExtension: number;
  /** Waist edge to crotch point (cm). */
  rise: number;
  length: number;
  legHem: number;
};

/** Core drafting numbers (cm) for one leg of elastic-waist knit trousers (the waistband is a separate piece). */
export function calcPantsBlock({ measurements: m, style }: GarmentSpec): PantsBlock {
  const hipQuarter = (m.hip + FIT_EASE[style.fit] / 2) / 4;
  const length = Math.max(m.length - WAISTBAND_FINISHED_CM, 30);
  return {
    frontWidth: hipQuarter - 1,
    backWidth: hipQuarter + 1,
    frontExtension: m.hip / 20,
    backExtension: m.hip / 10,
    rise: Math.min(m.hip * 0.27 - 3, length * 0.6),
    length,
    legHem: m.hip * LEG_HEM_RATIO[style.fit],
  };
}
