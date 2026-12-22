import { CM_PER_YARD, FABRIC_WIDTH_CM } from "@/lib/constants";
import type { DraftedPattern, YardageEstimate } from "@/types/pattern";
import { packOnCentreFolds } from "./packOnCentreFolds";
import { packOnFoldedFabric } from "./packOnFoldedFabric";
import { withoutRibBands } from "./withoutRibBands";

const SHRINK_AND_SQUARING = 1.1;
const EXTRA_CM = 10;

/**
 * Fabric for the garment, laid out the shorter of two ways a seamstress folds it: in half lengthwise, or with both selvedges
 * folded to the centre (pieces cut on the fold then sit side by side). Adds 10% for shrinkage and squaring the ends. No pieces (a
 * garment started from nothing, before any is drawn): no fabric.
 */
export function estimateYardage(pattern: DraftedPattern): YardageEstimate {
  // On folded cloth one laying cuts two.
  const pieces = withoutRibBands(pattern.pieces).flatMap((piece) => (piece.copies ? Array.from({ length: Math.ceil(piece.copies / 2) }, () => piece) : [piece]));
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
