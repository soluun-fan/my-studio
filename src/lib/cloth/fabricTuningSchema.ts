import { z } from "zod";
import { FABRIC_TUNING_RANGES } from "./fabricTuningRanges";
import type { FabricPhysics, FabricTuning } from "@/types/fabric";
export const fabricTuningSchema: z.ZodType<FabricTuning> = z.object(Object.fromEntries(
  (Object.keys(FABRIC_TUNING_RANGES) as (keyof FabricPhysics)[]).map((key) => [key, z.number().finite().min(FABRIC_TUNING_RANGES[key].min).max(FABRIC_TUNING_RANGES[key].max).optional()]),
)).strict();
