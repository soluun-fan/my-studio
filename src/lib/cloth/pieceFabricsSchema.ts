import { z } from "zod";
import { pieceIdSchema } from "@/lib/pattern/pieceIdSchema";
import { fabricIdSchema } from "./fabricIdSchema";

/** Pieces cut from another fabric than the garment's. */
export const pieceFabricsSchema = z.partialRecord(pieceIdSchema, fabricIdSchema);
