import { z } from "zod";
import { pieceIdSchema } from "@/lib/pattern/pieceIdSchema";

const point = z.object({ x: z.number().min(-500).max(500), y: z.number().min(-500).max(500) });
const world = z.number().min(-5).max(5);
/** A piece drawn by hand (`free-<n>`) or a drafted one. */
const clothPieceIdSchema = z.union([pieceIdSchema, z.templateLiteral(["free-", z.number().int().nonnegative()])]);
/** A tack's other end (D8): another piece's point, the avatar, or a place in space. */
const cut = z.string().min(1).max(40).optional();
const tackTo = z.union([z.object({ piece: clothPieceIdSchema, at: point, cut }), z.object({ avatar: z.literal(true) }), z.object({ world: z.tuple([world, world, world]) })]);

/** Per piece, as the drape request carries them: layer (0 … 9) and extra contact thickness (0 … 5 mm, D3), shrinkage (80 … 120 %, D6), state (D2), pressure (0 … 50 Pa, D7), Strengthen (1 … 20 ×, D2), elastic edges (D5), tacks (D8), glue and steam (D7). */
export const pieceContactsSchema = z.record(
  clothPieceIdSchema,
  z.object({
    layer: z.number().int().min(0).max(9).optional(), thicknessMm: z.number().min(0).max(5).optional(),
    weftPct: z.number().min(80).max(120).optional(), warpPct: z.number().min(80).max(120).optional(),
    state: z.enum(["frozen", "off", "solid"]).optional(), pressurePa: z.number().min(0).max(50).optional(), strengthen: z.number().min(1).max(20).optional(),
    glue: z.array(clothPieceIdSchema).max(8).optional(),
    grip: z.literal(true).optional(),
    tacks: z.array(z.object({ at: point, cut, to: tackTo, strength: z.number().min(0.05).max(1) })).max(64).optional(),
    steam: z.array(z.object({ at: point, radius: z.number().min(1).max(50), percent: z.number().min(80).max(120), hardness: z.number().min(0).max(1) })).max(16).optional(),
    elastic: z.array(z.object({ edge: z.string().min(1).max(40), ratio: z.number().min(0.4).max(1), strength: z.number().min(0.05).max(1) })).max(8).optional(),
  }),
);
