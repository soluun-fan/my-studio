import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { calcPantsBlock } from "./calcPantsBlock";
import { draftPantsLeg } from "./draftPantsLeg";
import { draftWaistband } from "./draftWaistband";
import { finishPiece } from "./finishPiece";
import { layoutPieces } from "./layoutPieces";

/** Front leg, back leg and waistband of elastic-waist knit trousers (shorts when the length is short). */
export function draftPantsPattern(spec: GarmentSpec): DraftedPattern {
  const block = calcPantsBlock(spec);
  const allowance = spec.style.seamAllowance;
  // Two front and two back legs: the whole top edge is twice front plus back.
  const topEdge = 2 * (block.frontWidth + block.backWidth);
  const pieces = [
    finishPiece(draftPantsLeg(block, "front"), allowance),
    finishPiece(draftPantsLeg(block, "back"), allowance),
    finishPiece(draftWaistband(topEdge), allowance),
  ];
  const size = layoutPieces(pieces);
  return { pieces, ...size, armholeLength: 0, sleeveCapLength: 0, necklineLength: 0, neckbandLength: 0, seamMismatch: 0 };
}
