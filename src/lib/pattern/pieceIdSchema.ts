import { z } from "zod";
import type { PieceId } from "@/types/pattern";

/** Every piece id, as a record so a new `PieceId` that is missing here fails the type check. */
const PIECE_ID_SET: Record<PieceId, true> = {
  front: true, back: true, sleeve: true, neckband: true, skirtFront: true, skirtBack: true, pantsFront: true, pantsBack: true,
  waistband: true, sash: true, topBand: true, armholeBand: true, collar: true, collarStand: true, placket: true, pocket: true, cuff: true,
  hood: true, deelBody: true, deelBack: true, deelOuterFront: true, deelInnerFront: true, deelSleeve: true, deelCollar: true, facing: true, hemBand: true, deelCuff: true,
  topSleeve: true, underSleeve: true, underCollar: true, topCollar: true, liningBack: true, liningFront: true, liningTopSleeve: true, liningUnderSleeve: true,
  deelCollarEdging: true, deelOpeningEdging: true, deelHemEdging: true, deelSleeveEdging: true, deelOpeningFacing: true, deelHemFacing: true, deelInnerHemFacing: true, deelSleeveFacing: true,
  deelButtonStrip: true, deelLoopStrip: true, deelInnerEnger: true,
  vestOuterFront: true, vestInnerFront: true, vestBackNeckFacing: true, vestOuterFacing: true, vestInnerFacing: true, vestBackArmholeFacing: true, vestFrontArmholeFacing: true,
};
const PIECE_IDS = Object.keys(PIECE_ID_SET) as [PieceId, ...PieceId[]];

/** A pattern piece the studio drafts. */
export const pieceIdSchema = z.enum(PIECE_IDS);
