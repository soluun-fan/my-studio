import { z } from "zod";
import { seamSideSchema } from "@/lib/sewing/seamSideSchema";

/** A garment's zippers (G2) as a drape request carries them. */
export const zipperSchema = z.object({
  id: z.templateLiteral(["zipper-", z.number().int().min(1)]), a: seamSideSchema, b: seamSideSchema, closed: z.number().min(0).max(1),
});
