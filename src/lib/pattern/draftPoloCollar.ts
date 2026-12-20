import type { PieceDraft } from "@/types/pattern";
import { draftStrip } from "./draftStrip";
import { POLO_CM } from "./poloSizes";

/**
 * The polo collar (ALD p.72 ref. 7): a rectangle as long as the whole neckline, centre front to centre front, and 4 × the finished
 * fall deep, folded in half lengthways (the fold drawn as a guide); rib or self-knit, the grain across it.
 */
export function draftPoloCollar(necklineLength: number): PieceDraft {
  return draftStrip("collar", necklineLength, 2 * POLO_CM.collarFall, true);
}
