import { z } from "zod";
import { pieceIdSchema } from "@/lib/pattern/pieceIdSchema";

/** A piece drawn by hand (`free-<n>`) or a drafted one. */
const clothPieceIdSchema = z.union([pieceIdSchema, z.templateLiteral(["free-", z.number().int().nonnegative()])]);

/** Per piece, as the drape request carries them: layer (0 … 9) and extra contact thickness (0 … 5 mm, D3), shrinkage (80 … 120 %, D6), state (D2), pressure (0 … 50 Pa, D7), elastic edges (D5). */
export const pieceContactsSchema = z.record(
  clothPieceIdSchema,
  z.object({
    layer: z.number().int().min(0).max(9).optional(), thicknessMm: z.number().min(0).max(5).optional(),
    weftPct: z.number().min(80).max(120).optional(), warpPct: z.number().min(80).max(120).optional(),
    state: z.enum(["frozen", "off", "solid"]).optional(), pressurePa: z.number().min(0).max(50).optional(),
    elastic: z.array(z.object({ edge: z.string().min(1).max(40), ratio: z.number().min(0.4).max(1), strength: z.number().min(0.05).max(1) })).max(8).optional(),
  }),
);
