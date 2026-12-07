import { DRAPE_SECONDS } from "@/lib/constants";
import type { ClothLimb } from "@/types/cloth";

/** Shares of the drape: the support is whole until the first and gone by the second, so the cloth comes to rest without it. */
const HELD_UNTIL = 0.3;
const GONE_BY = 0.9;

/**
 * What holds the sleeves open while the tee is put on a bare torso, like the dresser's hand inside each sleeve: the
 * shoulder caps the form does not have, thinning to nothing as the cloth settles. Without it a limp sleeve falls shut at
 * once and its underarm folds through itself.
 */
export function sleeveSupport(caps: ClothLimb[], elapsed: number): ClothLimb[] {
  const share = Math.min(1, (GONE_BY - elapsed / DRAPE_SECONDS) / (GONE_BY - HELD_UNTIL));
  if (share <= 0) return [];
  return caps.map((cap) => ({ ...cap, ra: cap.ra * share, rb: cap.rb * share }));
}
