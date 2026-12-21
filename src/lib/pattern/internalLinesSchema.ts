import { z } from "zod";
import type { InternalLine } from "@/types/internalLines";

/** How far (cm) from a piece's frame a point may lie, how many segments a line and how many lines a design may have. */
const MOST_CM = 600, MOST_SEGMENTS = 200, MOST_LINES = 200;
const point = z.object({ x: z.number().min(-MOST_CM).max(MOST_CM), y: z.number().min(-MOST_CM).max(MOST_CM) });
const segment = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("line"), to: point }),
  z.object({ kind: z.literal("cubic"), c1: point, c2: point, to: point }),
]);
const line = z.object({
  id: z.custom<InternalLine["id"]>((value) => typeof value === "string" && /^line-[1-9]\d{0,3}$/.test(value)),
  piece: z.string().min(1).max(40) as z.ZodType<InternalLine["piece"]>,
  start: point,
  path: z.array(segment).min(1).max(MOST_SEGMENTS),
  isClosed: z.boolean(),
  use: z.enum(["guide", "fold", "cut"]).optional(),
  fold: z.object({ angle: z.number().min(-Math.PI).max(Math.PI), strength: z.number().min(0).max(100), taper: z.enum(["start", "end"]).optional() }).optional(),
});

/** Lines drawn inside pieces (`GarmentSpec.internalLines`, B4), checked wherever a spec comes in: ids unique, closed shapes closed. */
export const internalLinesSchema = z.array(line).max(MOST_LINES)
  .refine((lines) => new Set(lines.map(({ id }) => id)).size === lines.length)
  .refine((lines) => lines.every(({ start, path, isClosed }) => !isClosed || Math.hypot(path.at(-1)!.to.x - start.x, path.at(-1)!.to.y - start.y) < 1e-3));
