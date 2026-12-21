import { z } from "zod";
import type { SeamEdits } from "@/types/sewing";
import { seamSideSchema } from "./seamSideSchema";

/** How many seams a design may add and spans a seam side may join. */
const MOST_SEAMS = 200, MOST_SPANS = 12;
const side = seamSideSchema;
const seam = z.object({
  id: z.string().min(1).max(80),
  a: z.array(side).min(1).max(MOST_SPANS),
  b: z.array(side).min(1).max(MOST_SPANS),
  flip: z.boolean().optional(),
  kind: z.enum(["turned", "flat", "fold"]).optional(),
  fold: z.object({ angle: z.number().min(-Math.PI).max(Math.PI), strength: z.number().min(0).max(100), taper: z.enum(["start", "end"]).optional() }).optional(),
  from: z.enum(["draft", "user"]),
  linked: z.literal(false).optional(),
});

/** Seams sewn or unpicked by hand (`GarmentSpec.seams`), checked wherever a spec comes in: the drape service and saved designs. */
export const seamEditsSchema: z.ZodType<SeamEdits> = z.object({
  added: z.array(seam).max(MOST_SEAMS),
  removed: z.array(z.string().max(80)).max(MOST_SEAMS),
});
