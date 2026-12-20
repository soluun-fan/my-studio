import type { PieceDraft } from "@/types/pattern";
import { draftStrip } from "./draftStrip";
import { POLO_CM } from "./poloSizes";

/**
 * A polo placket strip (ALDM ch.3 ref. 2, cut as two strips, D-49): as long as the opening is deep, folded in half lengthways to
 * the opening's width, grain along it. Cut twice: the over strip (buttonholes) and the under strip (buttons).
 */
export function draftPlacket(): PieceDraft {
  return { ...draftStrip("placket", POLO_CM.placketDepth, POLO_CM.placketWidth, false), cut: "pair" };
}
