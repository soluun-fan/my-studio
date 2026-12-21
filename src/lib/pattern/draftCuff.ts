import type { PieceDraft } from "@/types/pattern";
import { draftStrip } from "./draftStrip";
import { RIB_CUFF } from "./ribCuff";

/**
 * One rib cuff, cut as a pair: a strip folded lengthways, a share of the sleeve hem (`hemWidth`, cm; looser on a short sleeve) and finished
 * `RIB_CUFF.finished` deep, grain across it. A bishop sleeve passes a plain sleeve's hem instead of its own, to gather into it. Its ends are sewn into a ring that meets the underarm seam; its notches quarter it.
 */
export function draftCuff(hemWidth: number, sleeveLength: number): PieceDraft {
  const share = sleeveLength <= RIB_CUFF.shortUpTo ? RIB_CUFF.shortShare : RIB_CUFF.share;
  return { ...draftStrip("cuff", hemWidth * share, RIB_CUFF.finished, true), cut: "pair" };
}
