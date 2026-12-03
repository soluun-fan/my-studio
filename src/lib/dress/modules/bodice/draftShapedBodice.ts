import { distance } from "@/lib/dress/geometry/distance";
import type { BodiceParts } from "@/types/dress";
import type { DressDesign, DressPiece } from "@/types/dressPattern";
import type { Point } from "@/types/pattern";
import { applySleeveless } from "./applySleeveless";
import { frontWaistDrop } from "./frontWaistDrop";
import { shapeBodiceBack } from "./shapeBodiceBack";
import { shapeBodiceFront } from "./shapeBodiceFront";
import { waistShapingAmounts } from "./waistShapingAmounts";

/**
 * Bodice for a waist-seam dress (ALD p.30 step 1): block → sleeveless armhole (p.28) → waist shaping (p.29).
 * DECISION(D-7) TODO(pattern-maker): the front side-waist point is raised or lowered so both side seams are
 * equal; the shaping amounts stay as the book splits them.
 */
export function draftShapedBodice(
  blockParts: BodiceParts,
  design: Pick<DressDesign, "fit" | "sleeve" | "closure">,
  waist: number,
): { back: DressPiece; front: DressPiece; backSideWaist: Point; frontSideWaist: Point } {
  const sleeveless = design.sleeve === "sleeveless";
  const parts = sleeveless ? applySleeveless(blockParts) : blockParts;
  const sideWaistX = blockParts.backSideScye.x;
  const shaping = waistShapingAmounts(design.fit, sleeveless, blockParts.cfWaist.x - blockParts.cbWaist.x, waist, true);
  const sideEdge = design.closure === "side_zip" ? "zip" : "seam";

  const back = shapeBodiceBack({
    parts,
    sideWaistX,
    backSide: shaping.backSide,
    backDart: shaping.backDart,
    centreBackEdge: design.closure === "center_back_zip" ? "zip" : "fold",
    sideEdge,
  });

  const backSideLength = distance(parts.backSideScye, { x: sideWaistX - shaping.backSide, y: blockParts.cbWaist.y });
  const frontSideX = sideWaistX + shaping.frontSide;
  const dx = frontSideX - parts.frontSideScye.x;
  const frontSideWaist = { x: frontSideX, y: parts.frontSideScye.y + Math.sqrt(backSideLength ** 2 - dx ** 2) };

  const front = shapeBodiceFront({
    parts,
    sideWaist: frontSideWaist,
    frontDart: shaping.frontDart,
    drop: frontWaistDrop(parts.sizeGroup),
    sideEdge,
  });

  return { back, front, backSideWaist: { x: sideWaistX - shaping.backSide, y: blockParts.cbWaist.y }, frontSideWaist };
}
