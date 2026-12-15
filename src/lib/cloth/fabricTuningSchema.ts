import { z } from "zod";
import type { FabricPhysics } from "@/types/fabric";
import { FABRIC_TUNING_RANGES } from "./fabricTuningRanges";

const keys = Object.keys(FABRIC_TUNING_RANGES) as (keyof FabricPhysics)[];

/** A fabric's physical properties as set in the Property Editor: each one optional, and only within the sliders' range. */
export const fabricTuningSchema = z
  .object(Object.fromEntries(keys.map((key) => [key, z.number().min(FABRIC_TUNING_RANGES[key].min).max(FABRIC_TUNING_RANGES[key].max).optional()])))
  .strict();
