import { NECKBAND_FINISHED_CM } from "@/lib/constants";
import type { Collar } from "@/types/collar";
import type { PieceDraft } from "@/types/pattern";
import { COLLAR_CM } from "./collarSizes";
import { draftStrip } from "./draftStrip";

/**
 * A collar's pieces, each as long as the whole neckline, centre front to centre front, folded in half lengthways (the fold drawn
 * as a guide); the piece sewn to the neckline comes first. Polo (ALD p.72 ref. 7): 4 × the finished fall deep, rib or self-knit,
 * the grain across it. Mandarin (D-50): a straight stand, interfaced. Shirt (ALD p.72 ref. 9, D-51): the stand, then the collar
 * sewn to its top edge, both interfaced, the grain along them. Henley (D-52): the rib neckband, not stretched (the placket opens).
 */
export function draftCollar(collar: Collar, necklineLength: number): PieceDraft[] {
  if (collar === "polo") return [draftStrip("collar", necklineLength, 2 * COLLAR_CM.poloFall, true)];
  if (collar === "henley") return [draftStrip("neckband", necklineLength, NECKBAND_FINISHED_CM, true)];
  if (collar === "mandarin") return [draftStrip("collar", necklineLength, COLLAR_CM.mandarinStand, false)];
  return [draftStrip("collarStand", necklineLength, COLLAR_CM.shirtStand, false), draftStrip("collar", necklineLength, COLLAR_CM.shirtCollar, false)];
}
