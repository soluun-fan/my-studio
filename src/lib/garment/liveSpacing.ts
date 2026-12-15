import type { SimulationQuality } from "@/types/quality";

/** Live cloth spacing (m) per simulation quality (plan D1): normal is what the live cloth always had. */
const SPACING: Record<SimulationQuality, number> = { fast: 0.025, normal: 0.02, fitting: 0.016 };

/** How fine (m) the live cloth is cut at a simulation quality; normal when none is asked for. */
export function liveSpacing(quality?: SimulationQuality): number {
  return SPACING[quality ?? "normal"];
}
