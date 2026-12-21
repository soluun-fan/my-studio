import { z } from "zod";
import type { FreePiece } from "@/types/freePiece";

/** How far (cm) from the sheet's corner a drawn point may lie, how many segments a piece and how many pieces a design may have. */
const MOST_CM = 600, MOST_SEGMENTS = 200, MOST_PIECES = 24;
const point = z.object({ x: z.number().min(-MOST_CM).max(MOST_CM), y: z.number().min(-MOST_CM).max(MOST_CM) });
const tags = { onFold: z.boolean().optional(), isHem: z.boolean().optional(), edge: z.string().max(32).optional(), continues: z.boolean().optional() };
const segment = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("line"), to: point, ...tags }),
  z.object({ kind: z.literal("cubic"), c1: point, c2: point, to: point, ...tags }),
]);
const piece = z.object({
  id: z.custom<FreePiece["id"]>((value) => typeof value === "string" && /^free-[1-9]\d{0,2}$/.test(value)),
  start: point,
  outline: z.array(segment).min(2).max(MOST_SEGMENTS),
  cut: z.enum(["single", "pair"]),
  grainAngle: z.number().min(-180).max(180),
  allowance: z.number().min(0).max(5),
  name: z.string().max(40).optional(),
  mirror: z.object({ of: z.custom<FreePiece["id"]>((value) => typeof value === "string" && /^free-[1-9]\d{0,2}$/.test(value)), at: point }).optional(),
  dressedLast: z.boolean().optional(),
  trim: z.discriminatedUnion("kind", [
    z.object({ kind: z.literal("belt"), type: z.enum(["leather", "suede", "webbing", "sash", "elastic"]) }),
    z.object({ kind: z.literal("tie") }),
  ]).optional(),
});

/** Pieces drawn by hand (`GarmentSpec.freePieces`), checked wherever a spec comes in: ids unique, each outline closed. */
export const freePiecesSchema = z.array(piece).max(MOST_PIECES)
  .refine((pieces) => new Set(pieces.map(({ id }) => id)).size === pieces.length)
  .refine((pieces) => pieces.every(({ start, outline }) => Math.hypot(outline.at(-1)!.to.x - start.x, outline.at(-1)!.to.y - start.y) < 1e-3))
  // A linked mirror (B7) mirrors a piece that exists and is not itself a mirror, never itself.
  .refine((pieces) => pieces.every(({ id, mirror }) => !mirror || (mirror.of !== id && pieces.some((other) => other.id === mirror.of && !other.mirror))));
