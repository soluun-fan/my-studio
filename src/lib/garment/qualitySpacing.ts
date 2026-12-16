import { DRAPE_FINE_DISTANCE } from "@/lib/constants";
import type { SimulationQuality } from "@/types/quality";
import { fineSpacing } from "./fineSpacing";

/** The finest (m) the final cloth is cut at fast and fitting quality, and the particle budget fitting may spend (twice normal's). */
const FAST_DISTANCE = 0.01;
const FITTING_DISTANCE = 0.005;
const FITTING_BUDGET = 44000;

/**
 * How fine (m) the final cloth is cut at each simulation quality (plan D1), for a garment cut into `count` particles `spacing`
 * apart: normal as always (`fineSpacing`, 7.5 mm within its budget), fast coarser (10 mm), fitting finer (5 mm within twice the
 * budget, so about two to three times as long).
 */
export function qualitySpacing(quality: SimulationQuality | undefined, count: number, spacing: number): number {
  if (quality === "fast") return Math.max(FAST_DISTANCE, fineSpacing(count, spacing));
  if (quality === "fitting") return Math.max(FITTING_DISTANCE, Math.min(DRAPE_FINE_DISTANCE, spacing * Math.sqrt(count / FITTING_BUDGET)));
  return fineSpacing(count, spacing);
}
