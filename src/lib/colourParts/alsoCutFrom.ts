import type { PieceId } from "@/types/pattern";

/**
 * 3D parts drawn from a second pattern piece besides the one `SHOWN_CUT_FROM` names: the deel's inner front is the right front of
 * its quarter and, under the outer front's lap, the inner энгэр (D-97).
 */
export const ALSO_CUT_FROM: Readonly<Partial<Record<PieceId, PieceId>>> = {
  deelInnerFront: "deelInnerEnger",
};
