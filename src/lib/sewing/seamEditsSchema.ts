import { z } from "zod";
import { clothPieceIdSchema } from "@/lib/pattern/clothPieceIdSchema";
import type { SeamEdits } from "@/types/sewing";

/** How many seams a design may add, spans a seam side may join, and segments an outline may have (as drawn pieces). */
const MOST_SEAMS = 200, MOST_SPANS = 12, MOST_SEGMENTS = 200;
const outlineAt = z.object({ segment: z.number().int().min(0).max(MOST_SEGMENTS), at: z.number().min(0).max(1) });
const side = z.object({
  piece: clothPieceIdSchema, from: outlineAt, to: outlineAt,
  isBackwards: z.boolean().optional(), copy: z.enum(["left", "right"]).optional(),
});
const seam = z.object({
  id: z.string().min(1).max(80),
  a: z.array(side).min(1).max(MOST_SPANS),
  b: z.array(side).min(1).max(MOST_SPANS),
  flip: z.boolean().optional(),
  kind: z.enum(["turned", "flat", "fold"]).optional(),
  fold: z.object({ angle: z.number().min(-Math.PI).max(Math.PI), strength: z.number().min(0).max(100) }).optional(),
  from: z.enum(["draft", "user"]),
});

/** Seams sewn or unpicked by hand (`GarmentSpec.seams`), checked wherever a spec comes in: the drape service and saved designs. */
export const seamEditsSchema: z.ZodType<SeamEdits> = z.object({
  added: z.array(seam).max(MOST_SEAMS),
  removed: z.array(z.string().max(80)).max(MOST_SEAMS),
});
