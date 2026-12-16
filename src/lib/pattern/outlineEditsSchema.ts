import { z } from "zod";
import { clothPieceIdSchema } from "./clothPieceIdSchema";

/** Furthest (cm) an added point or a handle may be moved, and how many points or shaped parts one piece may have. */
const MOST_CM = 60, MOST = 64;
const offset = z.object({ x: z.number().min(-MOST_CM).max(MOST_CM), y: z.number().min(-MOST_CM).max(MOST_CM) });
const added = z.object({ t: z.number().gt(0).lt(1), by: offset });
const shape = z.discriminatedUnion("kind", [z.object({ kind: z.literal("curve"), c1: offset, c2: offset }), z.object({ kind: z.literal("line") })]);
const few = (record: Record<string, unknown>) => Object.keys(record).length <= MOST;

/** Points added and parts bent or straightened by hand (`OutlineEdits`), checked wherever a spec comes in. */
export const outlineEditsSchema = z.partialRecord(
  clothPieceIdSchema,
  z.object({
    added: z.record(z.string().max(48), z.array(added).max(16)).refine(few).optional(),
    shapes: z.record(z.string().max(56), shape).refine(few).optional(),
  }),
);
