import type { PieceDraft } from "@/types/pattern";
import { draftStrip } from "./draftStrip";
import { RIB_CUFF } from "./ribCuff";

/**
 * One rib cuff, cut as a pair: a strip folded lengthways, a share of the sleeve hem (`hemWidth`, cm; looser on a short sleeve) and finished
 * `RIB_CUFF.finished` deep, grain across it. A bishop sleeve passes a plain sleeve's hem instead of its own, to gather into it. Its ends are sewn into a ring that meets the underarm seam; its notches quarter it.
 * A jacket passes its own `share` (its hem band's): a woven sleeve's hem gathered onto an 80 % rib folded through itself in 3D.
 */
export function draftCuff(hemWidth: number, sleeveLength: number, share = sleeveLength <= RIB_CUFF.shortUpTo ? RIB_CUFF.shortShare : RIB_CUFF.share): PieceDraft {
  return { ...draftStrip("cuff", hemWidth * share, RIB_CUFF.finished, true), cut: "pair" };
}
