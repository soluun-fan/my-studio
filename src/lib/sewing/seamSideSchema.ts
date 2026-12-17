import { z } from "zod";
import { clothPieceIdSchema } from "@/lib/pattern/clothPieceIdSchema";

/** Segments an outline may have (as drawn pieces). */
const MOST_SEGMENTS = 200;
const outlineAt = z.object({ segment: z.number().int().min(0).max(MOST_SEGMENTS), at: z.number().min(0).max(1) });

/** One side of a seam (`SeamSide`): a span round a piece's outline, from one place on it to another. Zippers use it too (G2). */
export const seamSideSchema = z.object({
  piece: clothPieceIdSchema, from: outlineAt, to: outlineAt,
  isBackwards: z.boolean().optional(), copy: z.enum(["left", "right"]).optional(),
});
