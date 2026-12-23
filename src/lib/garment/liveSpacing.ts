import { garmentKind } from "@/lib/pattern/garmentKind";
import type { GarmentSpec } from "@/types/pattern";
import type { SimulationQuality } from "@/types/quality";

/** Live cloth spacing (m) per simulation quality (plan D1): normal is what the live cloth always had. */
const SPACING: Record<SimulationQuality, number> = { fast: 0.025, normal: 0.02, fitting: 0.016 };

/**
 * How fine (m) the live cloth is cut at a simulation quality; normal when none is asked for. A хантааз is never cut coarser than
 * fitting (D-77, 2026-12-23): at 2 cm its inner front slipped out through the outer front's lap at the hem (30–105 crossings, the
 * right side seen hanging open), at 1.6 cm none, as on the server's cloth.
 */
export function liveSpacing(quality?: SimulationQuality, spec?: GarmentSpec): number {
  const spacing = SPACING[quality ?? "normal"];
  return spec && garmentKind(spec) === "vest" ? Math.min(spacing, SPACING.fitting) : spacing;
}
