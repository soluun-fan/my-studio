import { z } from "zod";

/** What a browser may report. The AI's own steps are written by the photo route, so they are refused here. */
export const journeyRequestSchema = z.discriminatedUnion("name", [
  z.object({ name: z.literal("visit") }),
  z.object({ name: z.enum(["image_uploaded", "image_generated", "pattern_generated"]), runId: z.uuid() }),
  z.object({ name: z.literal("generation_failed"), runId: z.uuid(), detail: z.literal("drape") }),
]);
