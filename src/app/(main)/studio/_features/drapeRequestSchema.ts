import { z } from "zod";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { MEASUREMENT_FIELDS } from "@/lib/constants";
import type { DrapeRequest } from "@/types/drape";
import type { FabricId } from "@/types/fabric";
import type { MeasurementKey } from "@/types/pattern";

const range = (key: MeasurementKey) => {
  const field = MEASUREMENT_FIELDS.find((candidate) => candidate.key === key);
  return z.number().min(field?.min ?? 0).max(field?.max ?? 0);
};

/** What the browser may ask the drape service for: the studio's own choices, within the sliders' ranges. */
export const drapeRequestSchema: z.ZodType<DrapeRequest> = z.object({
  spec: z.object({
    measurements: z.object({ chest: range("chest"), waist: range("waist"), hip: range("hip"), length: range("length"), sleeve: range("sleeve") }),
    style: z.object({
      fit: z.enum(["slim", "regular", "oversized"]),
      neckline: z.enum(["crew", "vneck"]),
      seamAllowance: z.union([z.literal(1), z.literal(1.5)]),
    }),
  }),
  fabric: z.enum(Object.keys(FABRIC_PRESETS) as [FabricId, ...FabricId[]]),
  mannequin: z.object({
    kind: z.enum(["form", "body"]),
    gender: z.enum(["female", "male"]),
    display: z.enum(["torso", "shoulders", "full", "none"]),
    pose: z.enum(["relaxed", "hands_on_hips", "crossed"]),
  }),
});
