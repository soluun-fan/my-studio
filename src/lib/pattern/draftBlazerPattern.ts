import type { DraftedPattern, GarmentSpec, PieceDraft } from "@/types/pattern";
import { BLAZER_ALLOWANCE } from "./blazerAllowance";
import { calcBlazerBlock } from "./calcBlazerBlock";
import { calcBlazerFront } from "./calcBlazerFront";
import { calcSleeveFrame } from "./calcSleeveFrame";
import { draftBlazerBack } from "./draftBlazerBack";
import { draftBlazerCollar } from "./draftBlazerCollar";
import { draftBlazerFacing } from "./draftBlazerFacing";
import { draftBlazerFront } from "./draftBlazerFront";
import { draftBlazerLiningFront } from "./draftBlazerLiningFront";
import { draftTopSleeve } from "./draftTopSleeve";
import { draftUnderSleeve } from "./draftUnderSleeve";
import { edgeLength } from "./edgeLength";
import { edgePolyline } from "./edgePolyline";
import { finishPiece } from "./finishPiece";
import { layoutPieces } from "./layoutPieces";

/** ALD p.20: 12–13 = shoulder + 1.5 "includes 0.5 ease": the back shoulder is drafted this much longer and eased onto the front's. */
const SHOULDER_EASE_CM = 0.5;

/**
 * A blazer (D-68, `style.jacketCut: "blazer"`): ALD p.20's tailored jacket block with its standard fitted shaping (p.21), the two-piece
 * sleeve of ALD p.26 drafted to its armscye, ALDM ch.7 ref. 8's gents collar and rever on its front, a facing, and the lining of ALD
 * p.130; allowances of ALD p.129 (1 on seams, hems 4 on the body and 4.5 on the sleeves, 1 on the hem under the facing, vents).
 */
export function draftBlazerPattern(spec: GarmentSpec): DraftedPattern {
  const { style: { seamAllowance: sa }, measurements } = spec, block = calcBlazerBlock(spec);
  const front = calcBlazerFront(block, edgeLength(draftBlazerBack(block, 0, sa), "neck"));
  const frame = calcSleeveFrame(block, edgePolyline(draftBlazerBack(block, 0, sa), "armhole"), edgePolyline(draftBlazerFront(block, front, 0), "armhole"), measurements.sleeve, block.fitting === "easy");
  const [backPitchY, frontPitchY] = [block.armscyeY - frame.backPitch, block.armscyeY - frame.frontPitch];
  const back = draftBlazerBack(block, backPitchY, sa), frontPiece = draftBlazerFront(block, front, frontPitchY);
  const [topSleeve, underSleeve] = [draftTopSleeve(frame), draftUnderSleeve(frame)];
  const [underCollar, topCollar] = draftBlazerCollar(front);
  const sleeveLining = { hemY: frame.length + BLAZER_ALLOWANCE.sleeveHem - BLAZER_ALLOWANCE.liningAboveHem - sa };
  const body = { hem: BLAZER_ALLOWANCE.hem }, sleeve = { hem: BLAZER_ALLOWANCE.sleeveHem };
  const drafts: PieceDraft[] = [
    { ...back, bookAllowances: body }, { ...frontPiece, bookAllowances: { ...body, facingHem: sa } },
    { ...topSleeve, bookAllowances: sleeve }, { ...underSleeve, bookAllowances: sleeve },
    underCollar, topCollar, draftBlazerFacing(block, front, sa),
    draftBlazerBack(block, backPitchY, sa, true), draftBlazerLiningFront(block, front, sa), draftTopSleeve(frame, sleeveLining), draftUnderSleeve(frame, sleeveLining),
  ];
  const pieces = drafts.map((draft) => finishPiece(draft, sa));
  const necklineLength = 2 * (edgeLength(back, "neck") + edgeLength(frontPiece, "neck"));
  const shoulderGap = Math.abs(edgeLength(back, "shoulder") - edgeLength(frontPiece, "shoulder") - SHOULDER_EASE_CM);
  return {
    pieces,
    ...layoutPieces(pieces),
    armholeLength: edgeLength(back, "armhole") + edgeLength(frontPiece, "armhole"),
    sleeveCapLength: edgeLength(topSleeve, "head") + edgeLength(underSleeve, "head"),
    necklineLength,
    neckbandLength: 2 * edgeLength(underCollar, "neck"),
    seamMismatch: Math.max(shoulderGap, Math.abs(edgeLength(back, "side") - edgeLength(frontPiece, "side")), Math.abs(edgeLength(topSleeve, "frontSeam") - edgeLength(underSleeve, "frontSeam"))),
  };
}
