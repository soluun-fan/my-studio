import { z } from "zod";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { FABRIC_TUNING_RANGES } from "@/lib/cloth/fabricTuningRanges";
import type { DrapeRequest } from "@/types/drape";
import type { FabricId, FabricPhysics } from "@/types/fabric";
import { mannequinSettingsSchema } from "./mannequinSettingsSchema";
import { specSchema } from "./specSchema";

/** What the browser may ask the drape service for. */
export const drapeRequestSchema: z.ZodType<DrapeRequest> = z.object({
  spec: specSchema,
  fabric: z.enum(Object.keys(FABRIC_PRESETS) as [FabricId, ...FabricId[]]),
  tuning: z.object(Object.fromEntries((Object.keys(FABRIC_TUNING_RANGES) as (keyof FabricPhysics)[]).map((key) => [key, z.number().min(FABRIC_TUNING_RANGES[key].min).max(FABRIC_TUNING_RANGES[key].max).optional()]))).strict().optional(),
  mannequin: mannequinSettingsSchema,
  construction: z.literal("ruffle").optional(),
  under: z.object({ spec: specSchema, fabric: z.enum(Object.keys(FABRIC_PRESETS) as [FabricId, ...FabricId[]]) }).optional(),
});
