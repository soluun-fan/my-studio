import { z } from "zod";
import { GARMENT_KINDS } from "@/lib/constants";
import { clothPieceIdSchema } from "@/lib/pattern/clothPieceIdSchema";
import { BUTTON } from "./buttonSettings";

const point = z.object({ x: z.number().min(-500).max(500), y: z.number().min(-500).max(500) });
const within = ({ min, max }: { min: number; max: number }) => z.number().min(min).max(max);
const hole = z.object({
  id: z.templateLiteral(["buttonhole-", z.number().int().min(1)]), piece: clothPieceIdSchema, at: point,
  lengthMm: within(BUTTON.holeLengthMm), angle: z.number().min(-180).max(180),
});
const button = z.object({
  id: z.templateLiteral(["button-", z.number().int().min(1)]), piece: clothPieceIdSchema, at: point,
  sizeMm: within(BUTTON.sizeMm), holes: z.union([z.literal(2), z.literal(4)]), colour: z.string().regex(/^#[0-9a-f]{6}$/i),
  holeId: z.templateLiteral(["buttonhole-", z.number().int().min(1)]).optional(),
});

/**
 * A garment's buttons and buttonholes (G1) as kept in browser storage and the project file, so a hand-edited file never breaks
 * the studio. A button may only name a buttonhole the garment has.
 */
export const savedButtonsSchema = z.object({
  kind: z.enum(GARMENT_KINDS),
  buttons: z.array(button).max(60), holes: z.array(hole).max(60),
}).refine(({ buttons, holes }) => buttons.every(({ holeId }) => !holeId || holes.some(({ id }) => id === holeId)), { message: "A button names a buttonhole the garment does not have." });
