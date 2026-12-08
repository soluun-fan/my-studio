import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { calcSkirtBlock } from "./calcSkirtBlock";
import { draftSkirtPiece } from "./draftSkirtPiece";
import { draftWaistband } from "./draftWaistband";
import { finishPiece } from "./finishPiece";
import { layoutPieces } from "./layoutPieces";

/** Front and back panels and the waistband of an elastic-waist knit skirt. */
export function draftSkirtPattern(spec: GarmentSpec): DraftedPattern {
  const block = calcSkirtBlock(spec);
  const allowance = spec.style.seamAllowance;
  const pieces = [
    finishPiece(draftSkirtPiece(block, "front"), allowance),
    finishPiece(draftSkirtPiece(block, "back"), allowance),
    // Two panels, each cut on the fold: the whole top edge is four quarters.
    finishPiece(draftWaistband(block.topQuarter * 4), allowance),
  ];
  const size = layoutPieces(pieces);
  return { pieces, ...size, armholeLength: 0, sleeveCapLength: 0, necklineLength: 0, neckbandLength: 0, seamMismatch: 0 };
}
