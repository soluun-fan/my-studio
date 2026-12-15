import { z } from "zod";
import { GARMENT_KINDS } from "@/lib/constants";
import { clothPieceIdSchema } from "@/lib/pattern/clothPieceIdSchema";

/** Furthest (cm) a piece may be moved on the sheet from where the layout put it. */
const MOST_CM = 500;

const placement = z.object({
  x: z.number().min(-MOST_CM).max(MOST_CM), y: z.number().min(-MOST_CM).max(MOST_CM),
  rotation: z.number().min(-360).max(360), flip: z.boolean(),
});

/** Pieces moved on the 2D sheet by hand, with the garment they belong to: kept in browser storage and the project file. */
export const pieceLayoutSchema = z.object({ kind: z.enum(GARMENT_KINDS), pieces: z.partialRecord(clothPieceIdSchema, placement) });

export type SavedPieceLayout = z.infer<typeof pieceLayoutSchema>;
