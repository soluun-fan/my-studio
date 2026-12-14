import { DRAPE_FINE_DISTANCE } from "@/lib/constants";

/**
 * Most particles (about) any garment is cut into for the fine drape: what long sleeves or trousers have at DRAPE_FINE_DISTANCE. A
 * larger garment (a deel, a flared dress) is cut a little coarser instead of taking two or three times as long. Not lower: trousers
 * cut coarser let a top worn over them pass through (tests/garment/layers). The coarse cut stays as it is for every garment: a deel
 * cut coarser there passes through itself (tests/garment/deel).
 */
const BUDGET = 22000;

/**
 * How fine (m) a garment cut into `count` particles `spacing` apart is cut for its final drape: DRAPE_FINE_DISTANCE, unless that
 * would give it more than BUDGET particles (they go as the area over the spacing squared). One rule for every garment.
 */
export function fineSpacing(count: number, spacing: number): number {
  return Math.max(DRAPE_FINE_DISTANCE, spacing * Math.sqrt(count / BUDGET));
}
