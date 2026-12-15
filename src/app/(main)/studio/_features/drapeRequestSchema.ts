import { z } from "zod";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { FABRIC_TUNING_RANGES } from "@/lib/cloth/fabricTuningRanges";
import type { DrapeRequest } from "@/types/drape";
import type { PieceId } from "@/types/pattern";
import type { FabricId, FabricPhysics } from "@/types/fabric";
import { mannequinSettingsSchema } from "./mannequinSettingsSchema";
import { specSchema } from "./specSchema";

const PIECE_IDS: [PieceId, ...PieceId[]] = ["front", "back", "sleeve", "neckband", "skirtFront", "skirtBack", "pantsFront", "pantsBack", "waistband", "sash", "topBand"];

/** What the browser may ask the drape service for. */
export const drapeRequestSchema: z.ZodType<DrapeRequest> = z.object({
  spec: specSchema,
  fabric: z.enum(Object.keys(FABRIC_PRESETS) as [FabricId, ...FabricId[]]),
  tuning: z.object(Object.fromEntries((Object.keys(FABRIC_TUNING_RANGES) as (keyof FabricPhysics)[]).map((key) => [key, z.number().min(FABRIC_TUNING_RANGES[key].min).max(FABRIC_TUNING_RANGES[key].max).optional()]))).strict().optional(),
  pieceFabrics: z.partialRecord(z.enum(PIECE_IDS), z.enum(Object.keys(FABRIC_PRESETS) as [FabricId, ...FabricId[]])).optional(),
  mannequin: mannequinSettingsSchema,
  construction: z.literal("ruffle").optional(),
  under: z.object({ spec: specSchema, fabric: z.enum(Object.keys(FABRIC_PRESETS) as [FabricId, ...FabricId[]]) }).optional(),
});
