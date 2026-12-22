import { CM_PER_YARD, FABRIC_WIDTH_CM } from "@/lib/constants";
import type { DraftedPattern, PatternPiece, YardageEstimate } from "@/types/pattern";
import { packOnCentreFolds } from "./packOnCentreFolds";
import { packOnFoldedFabric } from "./packOnFoldedFabric";
import { foldLinesOf } from "./foldLinesOf";
import { withoutRibBands } from "./withoutRibBands";

const SHRINK_AND_SQUARING = 1.1;
const EXTRA_CM = 10;

/**
 * Fabric for the garment, laid out the shorter of two ways a seamstress folds it: in half lengthwise, or with both selvedges
 * folded to the centre (pieces cut on the fold then sit side by side). A piece also folded across the grain (the deel's quarter,
 * folded at the shoulder, D-43) takes twice its length of the folded cloth. Adds 10% for shrinkage and squaring the ends. No
 * pieces (a garment started from nothing, before any is drawn): no fabric.
 */
export function estimateYardage(pattern: DraftedPattern): YardageEstimate {
  // On folded cloth one laying cuts two.
  // A piece on the fold is cut whole from one laying (twice over a fold across the grain), once per copy (the deel's collar, D-95).
  const layings = (piece: PatternPiece) => piece.cut === "fold" ? (piece.copies ?? 1) * 2 ** foldLinesOf(piece).filter((fold) => fold.isAcrossGrain).length : piece.copies ? Math.ceil(piece.copies / 2) : 1;
  const pieces = withoutRibBands(pattern.pieces).flatMap((piece) => Array.from({ length: layings(piece) }, () => piece));
  const half = packOnFoldedFabric(pieces), centre = packOnCentreFolds(pieces);
  const lengthCm = pieces.length ? Math.min(half, centre) * SHRINK_AND_SQUARING + EXTRA_CM : 0;
  return {
    fabricWidthCm: FABRIC_WIDTH_CM,
    layout: centre < half ? "centreFolds" : "halfFold",
    lengthCm,
    meters: Math.ceil(lengthCm / 10) / 10,
    yards: Math.ceil((lengthCm / CM_PER_YARD) * 8) / 8,
  };
}
