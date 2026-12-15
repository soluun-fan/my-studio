import { z } from "zod";
import { PIECE_SCALE_RANGE } from "./pieceScaleRange";
import { clothPieceIdSchema } from "./clothPieceIdSchema";

/** Pieces scaled by hand (`GarmentSpec.pieceScales`), checked wherever a spec comes in: the drape service and the saved design. */
export const pieceScalesSchema = z.partialRecord(clothPieceIdSchema, z.number().min(PIECE_SCALE_RANGE.min).max(PIECE_SCALE_RANGE.max));
