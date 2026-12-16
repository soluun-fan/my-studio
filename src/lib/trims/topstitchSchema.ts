import { z } from "zod";
import { clothPieceIdSchema } from "@/lib/pattern/clothPieceIdSchema";
import { TOPSTITCH } from "./topstitchSettings";

const outlineAt = z.object({ segment: z.number().int().min(0).max(999), at: z.number().min(0).max(1) });
const within = ({ min, max }: { min: number; max: number }) => z.number().min(min).max(max);

/** One topstitch as kept in browser storage and the project file (G3), so a hand-edited file never breaks the studio. */
export const topstitchSchema = z.object({
  id: z.templateLiteral(["topstitch-", z.number().int().min(1)]),
  piece: clothPieceIdSchema, from: outlineAt, to: outlineAt, isBackwards: z.boolean().optional(),
  rows: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  inset: within(TOPSTITCH.inset), gap: within(TOPSTITCH.gap), stitchLength: within(TOPSTITCH.stitchLength), thickness: within(TOPSTITCH.thickness),
  colour: z.string().regex(/^#[0-9a-f]{6}$/i),
});
