import { z } from "zod";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import type { DrapeRequest } from "@/types/drape";
import type { FabricId } from "@/types/fabric";
import { mannequinSettingsSchema } from "./mannequinSettingsSchema";
import { measurementsSchema } from "./measurementsSchema";

/** What the browser may ask the drape service for: the studio's own choices, within the sliders' ranges. */
export const drapeRequestSchema: z.ZodType<DrapeRequest> = z.object({
  spec: z.object({
    measurements: measurementsSchema,
    style: z.object({
      fit: z.enum(["slim", "regular", "oversized"]),
      neckline: z.enum(["crew", "vneck"]),
      seamAllowance: z.union([z.literal(1), z.literal(1.5)]),
    }),
  }),
  fabric: z.enum(Object.keys(FABRIC_PRESETS) as [FabricId, ...FabricId[]]),
  mannequin: mannequinSettingsSchema,
});
