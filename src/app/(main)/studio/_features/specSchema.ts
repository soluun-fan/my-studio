import { z } from "zod";
import { garmentKind } from "@/lib/pattern/garmentKind";
import { deelInputSchema } from "@/lib/deel/deelInputSchema";
import { KIND_MEASUREMENT_FIELDS } from "@/lib/pattern/kindMeasurementFields";
import type { GarmentSpec } from "@/types/pattern";
import { measurementsSchema } from "./measurementsSchema";

/** A garment the studio can draft: its own choices, every measurement within the sliders' ranges for that kind of garment. */
export const specSchema: z.ZodType<GarmentSpec> = z.object({
  kind: z.enum(["tee", "dress", "skirt", "pants", "deel"]).optional(),
  measurements: measurementsSchema.extend({ length: z.number() }),
  style: z.object({
    fit: z.enum(["slim", "regular", "oversized"]),
    neckline: z.enum(["crew", "vneck"]),
    seamAllowance: z.union([z.literal(1), z.literal(1.5)]),
  }),
  deel: deelInputSchema.optional(),
})
  .refine((spec) => KIND_MEASUREMENT_FIELDS[garmentKind(spec)].every(({ key, min, max }) => spec.measurements[key] >= min && spec.measurements[key] <= max))
  // A deel is drafted from its own entries, and only a deel carries them.
  .refine((spec) => (garmentKind(spec) === "deel") === (spec.deel !== undefined));
