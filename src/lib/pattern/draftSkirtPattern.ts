import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { calcSkirtBlock } from "./calcSkirtBlock";
import { draftSkirtPiece } from "./draftSkirtPiece";
import { draftWaistband } from "./draftWaistband";
import { finishPiece } from "./finishPiece";
import { layoutPieces } from "./layoutPieces";
import { withSidePocket } from "./withSidePocket";

/** Front and back panels and the waistband of an elastic-waist knit skirt, with pockets in its side seams if asked for. */
export function draftSkirtPattern(spec: GarmentSpec): DraftedPattern {
  const block = calcSkirtBlock(spec);
  const allowance = spec.style.seamAllowance;
  // Side pockets (D-64): the same bag on front and back, cut in one with each panel (HJA p.439).
  const panel = (side: "front" | "back") => {
    const drafted = draftSkirtPiece(block, side);
    return spec.style.sidePockets ? withSidePocket(drafted) ?? drafted : drafted;
  };
  const pieces = [
    finishPiece(panel("front"), allowance),
    finishPiece(panel("back"), allowance),
    // Two panels, each cut on the fold: the whole top edge is four quarters.
    finishPiece(draftWaistband(block.topQuarter * 4), allowance),
  ];
  const size = layoutPieces(pieces);
  return { pieces, ...size, armholeLength: 0, sleeveCapLength: 0, necklineLength: 0, neckbandLength: 0, seamMismatch: 0 };
}
