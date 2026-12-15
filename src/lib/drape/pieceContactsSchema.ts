import { z } from "zod";
import { pieceIdSchema } from "@/lib/pattern/pieceIdSchema";

/** A piece drawn by hand (`free-<n>`) or a drafted one. */
const clothPieceIdSchema = z.union([pieceIdSchema, z.templateLiteral(["free-", z.number().int().nonnegative()])]);

/** Layers (0 … 9), extra contact thickness (0 … 5 mm, plan D3) and shrinkage (80 … 120 %, plan D6) per piece, as the drape request carries them. */
export const pieceContactsSchema = z.record(
  clothPieceIdSchema,
  z.object({
    layer: z.number().int().min(0).max(9).optional(), thicknessMm: z.number().min(0).max(5).optional(),
    weftPct: z.number().min(80).max(120).optional(), warpPct: z.number().min(80).max(120).optional(),
  }),
);
