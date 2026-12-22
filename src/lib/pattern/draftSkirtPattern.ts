import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { calcSkirtBlock } from "./calcSkirtBlock";
import { draftDressSkirt } from "./draftDressSkirt";
import { draftSkirtPiece } from "./draftSkirtPiece";
import { draftWaistband } from "./draftWaistband";
import { finishPiece } from "./finishPiece";
import { layoutPieces } from "./layoutPieces";

/**
 * Front and back panels and the waistband of an elastic-waist knit skirt. As drafted (no `skirt`, or straight) the fit sets the
 * hem; a half circle, full circle or gathered skirt (D-78) takes the dress's skirt pieces (GEO, skirt-and-dress.md §6–7) cut to
 * the band's edge, which must still pass over the hips.
 */
export function draftSkirtPattern(spec: GarmentSpec): DraftedPattern {
  const block = calcSkirtBlock(spec);
  const allowance = spec.style.seamAllowance, shape = spec.style.skirt;
  const panel = (side: "front" | "back") => shape && shape !== "straight"
    ? draftDressSkirt({ waistHalf: block.topQuarter, hemHalf: block.hemQuarter, length: block.length }, shape, side)
    : draftSkirtPiece(block, side);
  const pieces = [
    finishPiece(panel("front"), allowance),
    finishPiece(panel("back"), allowance),
    // Two panels, each cut on the fold: the whole top edge (gathered or not) goes onto a band of four quarters.
    finishPiece(draftWaistband(block.topQuarter * 4), allowance),
  ];
  const size = layoutPieces(pieces);
  return { pieces, ...size, armholeLength: 0, sleeveCapLength: 0, necklineLength: 0, neckbandLength: 0, seamMismatch: 0 };
}
