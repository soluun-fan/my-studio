import { z } from "zod";
import type { FabricPhysics } from "@/types/fabric";
import { FABRIC_TUNING_RANGES } from "./fabricTuningRanges";

const keys = Object.keys(FABRIC_TUNING_RANGES) as (keyof FabricPhysics)[];

/** A fabric's physical properties as set in the Property Editor: each one optional, and only within the sliders' range. */
export const fabricTuningSchema = z
  .object({
    ...Object.fromEntries(keys.map((key) => [key, z.number().min(FABRIC_TUNING_RANGES[key].min).max(FABRIC_TUNING_RANGES[key].max).optional()])),
    // Friction on the form (J4): static and kinetic μ, 0.05 … 1.5.
    friction: z.number().min(0.05).max(1.5).optional(), kineticFriction: z.number().min(0.05).max(1.5).optional(),
    // Buckling (J3): the share of bending stiffness a fold keeps once buckled.
    bucklingRatio: z.number().min(0.05).max(1).optional(),
  })
  .strict();
