import { z } from "zod";
import { VIEWER } from "@/lib/constants";
import type { MannequinRequest } from "@/types/mannequin";
import { mannequinSettingsSchema } from "./mannequinSettingsSchema";
import { measurementsSchema } from "./measurementsSchema";

/** What the browser may ask the mannequin service for. The length is how far the garment reaches below the neck (`wearerOf`). */
export const mannequinRequestSchema: z.ZodType<MannequinRequest> = z.object({
  measurements: measurementsSchema.extend({ length: z.number().min(40).max(VIEWER.neckY * 100) }),
  mannequin: mannequinSettingsSchema,
});
