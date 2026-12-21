import { DEEL_DRAPE_FABRICS } from "@/lib/deel/deelDrapeFabrics";
import { z } from "zod";
import { fabricIdSchema } from "@/lib/cloth/fabricIdSchema";
import { fabricTuningSchema } from "@/lib/cloth/fabricTuningSchema";
import { pieceFabricsSchema } from "@/lib/cloth/pieceFabricsSchema";
import { pieceContactsSchema } from "@/lib/drape/pieceContactsSchema";
import { savedButtonsSchema } from "@/lib/trims/savedButtonsSchema";
import { zipperSchema } from "@/lib/trims/zipperSchema";
import type { DrapeRequest } from "@/types/drape";
import { mannequinSettingsSchema } from "./mannequinSettingsSchema";
import { outfitSchema } from "./outfitSchema";
import { specSchema } from "./specSchema";

/** What the browser may ask the drape service for. */
export const drapeRequestSchema: z.ZodType<DrapeRequest> = z.object({
  spec: specSchema,
  fabric: fabricIdSchema,
  tuning: fabricTuningSchema.optional(),
  pieceFabrics: pieceFabricsSchema.optional(),
  pieceContacts: pieceContactsSchema.optional(),
  mannequin: mannequinSettingsSchema,
  construction: z.literal("ruffle").optional(),
  under: z.object({ spec: specSchema, fabric: fabricIdSchema }).optional(),
  // Outfit (D12): up to three garments underneath, innermost first; each takes a full drape on the server.
  outfit: outfitSchema.optional(),
  quality: z.enum(["fast", "normal", "fitting"]).optional(),
  // Trims that hold the cloth: buttons buttoned through their holes (G1), zippers zipped up (G2).
  trims: z.object({ buttons: savedButtonsSchema.optional(), zippers: z.array(zipperSchema).max(12).optional() }).optional(),
})
  // A deel is draped only in the cloths that pass its crossing check (P1), whole or piece by piece.
  .refine(({ spec, fabric, pieceFabrics }) => spec.kind !== "deel" || [fabric, ...Object.values(pieceFabrics ?? {})].every((each) => !each || DEEL_DRAPE_FABRICS.includes(each)));
