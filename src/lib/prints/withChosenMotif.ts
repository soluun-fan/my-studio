import type { GarmentSpec } from "@/types/pattern";
import type { PlacedMotif } from "@/types/prints";
import { withPlacedMotif } from "./withPlacedMotif";

/**
 * A design with the placed ornament picked on the photo review card (D-78) in place of the one it had, in that one's colour: the
 * roundel, border and sleeve bands give way to each other; a badge cut from the photo stays unless "none" is picked.
 */
export function withChosenMotif(spec: GarmentSpec, chosen: PlacedMotif): GarmentSpec {
  const { motif, border, sleeveBands, badge, ...rest } = spec.prints ?? {};
  const hex = motif?.hex ?? border?.hex ?? sleeveBands?.hex ?? null;
  const kept = { ...rest, ...(badge && chosen !== "none" && { badge }) };
  return withPlacedMotif({ ...spec, prints: kept }, chosen, hex);
}
