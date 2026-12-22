import type { TeePhotoReading } from "@/types/ai";
import type { GarmentKind } from "@/types/pattern";
import type { PhotoLower } from "@/types/photoLower";

/**
 * What a photo showed worn below the top it was read for (coverage audit item 1), to be put on under it in 3D: only under a tee
 * or jacket, only when the reader saw it (not guessed, not unsure), in the colour measured on the thighs (`lowerHex`). Shorts are
 * always short. Null otherwise: the studio opens as before, with nothing underneath.
 */
export function lowerOfReading(reading: Pick<TeePhotoReading, "lowerGarment" | "lowerFit" | "lowerLength">, kind: GarmentKind, lowerHex: string | null | undefined): PhotoLower | null {
  const { lowerGarment, lowerFit, lowerLength } = reading;
  if ((kind !== "tee" && kind !== "jacket") || !lowerGarment) return null;
  if (lowerGarment.value === "none" || lowerGarment.source !== "detected" || lowerGarment.confidence === "low") return null;
  const length = lowerGarment.value === "shorts" ? "short" : (lowerLength?.value ?? "long");
  return { kind: lowerGarment.value, fit: lowerFit?.value ?? "regular", length, ...(lowerHex && { hex: lowerHex }) };
}
