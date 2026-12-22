import type { PieceDraft } from "@/types/pattern";
import { draftStrip } from "./draftStrip";
import { COLLAR_CM } from "./collarSizes";

/**
 * A polo placket strip (ALDM ch.3 ref. 2, cut as two strips, D-49): as long as the opening is deep, folded in half lengthways to
 * the opening's width, grain along it; `depth` is a jacket's whole front edge (D-60). Cut twice: the over strip (buttonholes) and the under strip (buttons).
 */
export function draftPlacket(depth: number = COLLAR_CM.placketDepth): PieceDraft {
  return { ...draftStrip("placket", depth, COLLAR_CM.placketWidth, false), cut: "pair" };
}
