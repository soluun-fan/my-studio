import { z } from "zod";
import { clothPieceIdSchema } from "./clothPieceIdSchema";

/** Furthest (cm) a point may be moved from where the draft puts it, and how many points one piece may have moved. */
const MOST_CM = 40, MOST_POINTS = 64;
const offset = z.object({ x: z.number().min(-MOST_CM).max(MOST_CM), y: z.number().min(-MOST_CM).max(MOST_CM) });

/** Outline points moved by hand (`PointMoves`), checked wherever a spec comes in: the drape service and the saved design. */
export const pointMovesSchema = z.partialRecord(
  clothPieceIdSchema,
  z.record(z.string().max(48), offset).refine((points) => Object.keys(points).length <= MOST_POINTS),
);
