import { z } from "zod";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { fabricTuningSchema } from "@/lib/cloth/fabricTuningSchema";
import { pieceFabricsSchema } from "@/lib/cloth/pieceFabricsSchema";
import type { DrapeRequest } from "@/types/drape";
import type { FabricId } from "@/types/fabric";
import { mannequinSettingsSchema } from "./mannequinSettingsSchema";
import { specSchema } from "./specSchema";

/** What the browser may ask the drape service for. */
export const drapeRequestSchema: z.ZodType<DrapeRequest> = z.object({
  spec: specSchema,
  fabric: z.enum(Object.keys(FABRIC_PRESETS) as [FabricId, ...FabricId[]]),
  tuning: fabricTuningSchema.optional(),
  pieceFabrics: pieceFabricsSchema.optional(),
  mannequin: mannequinSettingsSchema,
  construction: z.literal("ruffle").optional(),
  under: z.object({ spec: specSchema, fabric: z.enum(Object.keys(FABRIC_PRESETS) as [FabricId, ...FabricId[]]) }).optional(),
});
