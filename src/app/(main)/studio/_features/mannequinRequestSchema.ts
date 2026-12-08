import { z } from "zod";
import type { MannequinRequest } from "@/types/mannequin";
import { mannequinSettingsSchema } from "./mannequinSettingsSchema";
import { measurementsSchema } from "./measurementsSchema";

/** What the browser may ask the mannequin service for. */
export const mannequinRequestSchema: z.ZodType<MannequinRequest> = z.object({ measurements: measurementsSchema, mannequin: mannequinSettingsSchema });
