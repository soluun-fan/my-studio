import type { PieceId } from "@/types/pattern";

/**
 * 3D parts that are not a pattern piece of their own, and the piece they are cut from: the deel drapes its cut-in-one body
 * (`deelBody`) as a back, two fronts and two sleeves; a blazer drapes its two-piece sleeve and its collar as one each.
 */
export const SHOWN_CUT_FROM: Readonly<Partial<Record<PieceId, PieceId>>> = {
  deelBack: "deelBody",
  deelOuterFront: "deelBody",
  deelInnerFront: "deelBody",
  deelSleeve: "deelBody",
  sleeve: "topSleeve",
  collar: "topCollar",
};
