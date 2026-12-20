import type { Collar } from "@/types/collar";
import type { PieceDraft } from "@/types/pattern";
import { COLLAR_CM } from "./collarSizes";
import { draftStrip } from "./draftStrip";

/**
 * A collar as long as the whole neckline, centre front to centre front, folded in half lengthways (the fold drawn as a guide).
 * Polo (ALD p.72 ref. 7): 4 × the finished fall deep, rib or self-knit, the grain across it. Mandarin (D-50): a straight stand
 * twice its height, interfaced, the grain along it.
 */
export function draftCollar(collar: Collar, necklineLength: number): PieceDraft {
  return collar === "polo"
    ? draftStrip("collar", necklineLength, 2 * COLLAR_CM.poloFall, true)
    : draftStrip("collar", necklineLength, COLLAR_CM.mandarinStand, false);
}
