import type { GarmentSpec } from "@/types/pattern";
import type { PlacedMotif, PrintPlan } from "@/types/prints";

/** A placed ornament's size as a photo names it (cm): a chest roundel, a back roundel, a hem border's and sleeve bands' depth. Ours, from the reference photos. */
const SIZE = { chest: 14, back: 22, border: 7, bands: 5 };

/**
 * A garment read from a photo with the ornament placed on it (D-79) through the D-72 print plan: a roundel on the centre front or
 * back (`roundelDrawing`), a border of алхан хээ along the hem, bands of it round the sleeve ends; in the colour measured where it
 * lies (`hex`), else the print colour. A badge is the photo's own picture (`PhotoCrops`), put in the design by the studio.
 */
export function withPlacedMotif(spec: GarmentSpec, placed: PlacedMotif | undefined, hex: string | null): GarmentSpec {
  const colour = hex ? { hex } : {};
  const added: PrintPlan | null = placed === "chest_roundel" ? { motif: { khee: "roundel", at: "centreFront", widthCm: SIZE.chest, ...colour } }
    : placed === "back_roundel" ? { motif: { khee: "roundel", at: "centreBack", widthCm: SIZE.back, ...colour } }
    : placed === "hem_border" ? { border: { khee: "alkhan", depthCm: SIZE.border, ...colour } }
    : placed === "sleeve_bands" ? { sleeveBands: { khee: "alkhan", depthCm: SIZE.bands, ...colour } }
    : null;
  return added ? { ...spec, prints: { ...spec.prints, ...added } } : spec;
}
