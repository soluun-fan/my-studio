import type { DeelPhotoReading } from "@/types/ai";
import type { DeelDesign } from "@/types/deelPattern";
import { DEEL_PATTERN_SETTINGS } from "./deelPatternSettings";

/**
 * What the photo's reading changes in the pattern, within the source's own choices: the hem flare from the silhouette
 * (DT9 p.25 range, `flareBySilhouette`), a band cuff when one is seen, and no collar piece when the deel has none.
 * Without a reading: the source's block as drafted, with its collar.
 */
export function deelDesignOf(reading: DeelPhotoReading | null): DeelDesign {
  if (!reading?.isDeel) return { hemFlare: null, cuffBand: false, collar: true };
  const flares: Partial<Record<DeelPhotoReading["silhouette"], number>> = DEEL_PATTERN_SETTINGS.flareBySilhouette;
  return {
    hemFlare: flares[reading.silhouette] ?? null,
    cuffBand: reading.cuff === "band",
    collar: reading.collar !== "none",
  };
}
