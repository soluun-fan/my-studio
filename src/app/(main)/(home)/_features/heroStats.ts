import { draftPattern } from "@/lib/pattern/draftPattern";
import type { GarmentSpec } from "@/types/pattern";

export type HeroStats = { capEaseCm: number };

/** Number shown on the hero pattern picture, taken from the real draft of a spec (never typed in by hand). */
export function heroStats(spec: GarmentSpec): HeroStats {
  const pattern = draftPattern(spec);
  return { capEaseCm: pattern.sleeveCapLength - pattern.armholeLength };
}
