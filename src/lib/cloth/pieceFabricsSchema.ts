import { z } from "zod";
import { FABRIC_PRESETS } from "./fabricPresets";
import { fabricTuningSchema } from "./fabricTuningSchema";
import { pieceIdSchema } from "@/lib/pattern/pieceIdSchema";
import type { FabricId } from "@/types/fabric";
export const pieceFabricsSchema = z.partialRecord(pieceIdSchema, z.object({
  fabric: z.enum(Object.keys(FABRIC_PRESETS) as [FabricId, ...FabricId[]]), tuning: fabricTuningSchema.optional(),
}).strict());
