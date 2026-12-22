import { z } from "zod";
import { fabricIdSchema } from "@/lib/cloth/fabricIdSchema";
import { fabricTuningSchema } from "@/lib/cloth/fabricTuningSchema";
import { pieceFabricsSchema } from "@/lib/cloth/pieceFabricsSchema";
import { pieceContactsSchema } from "@/lib/drape/pieceContactsSchema";
import type { OutfitGarment } from "@/types/outfit";
import { specSchema } from "./specSchema";

/** Garments worn with the one being edited (plan D12), innermost first, those over it flagged: up to three, each a full drape on the server. */
export const outfitSchema: z.ZodType<OutfitGarment[]> = z.array(z.object({
  spec: specSchema, fabric: fabricIdSchema, tuning: fabricTuningSchema.optional(), pieceFabrics: pieceFabricsSchema.optional(),
  pieceContacts: pieceContactsSchema.optional(), construction: z.literal("ruffle").optional(),
  isOver: z.literal(true).optional(), isHidden: z.literal(true).optional(), hex: z.string().regex(/^#[0-9a-f]{6}$/i).optional(),
})).max(3);
