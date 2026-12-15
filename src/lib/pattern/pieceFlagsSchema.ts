import { z } from "zod";
import type { PieceFlags } from "@/types/pieceFlags";
import { clothPieceIdSchema } from "./clothPieceIdSchema";

/** Pieces hidden or locked (A5), as saved in browser storage and the project file. */
export const pieceFlagsSchema: z.ZodType<PieceFlags> = z.partialRecord(clothPieceIdSchema, z.object({ hidden: z.boolean().optional(), locked: z.boolean().optional() }));
