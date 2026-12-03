import { draftPattern } from "@/lib/pattern/draftPattern";
import { estimateYardage } from "@/lib/pattern/estimateYardage";
import type { GarmentSpec } from "@/types/pattern";

export type HeroStats = { pieces: number; armholeCm: number; capEaseCm: number; fabricMeters: number };

/** Headline numbers for the hero, taken from the real draft of a spec (never typed in by hand). */
export function heroStats(spec: GarmentSpec): HeroStats {
  const pattern = draftPattern(spec);
  return {
    pieces: pattern.pieces.length,
    armholeCm: pattern.armholeLength,
    capEaseCm: pattern.sleeveCapLength - pattern.armholeLength,
    fabricMeters: estimateYardage(pattern).meters,
  };
}
