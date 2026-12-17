import { z } from "zod";
import { pieceIdSchema } from "@/lib/pattern/pieceIdSchema";
import { fabricIdSchema } from "./fabricIdSchema";

/** Pieces cut from another fabric than the garment's: drafted pieces by name, pieces drawn by hand by id (`free-<n>`). */
export const pieceFabricsSchema = z.partialRecord(z.union([pieceIdSchema, z.templateLiteral(["free-", z.number().int().nonnegative()])]), fabricIdSchema);
