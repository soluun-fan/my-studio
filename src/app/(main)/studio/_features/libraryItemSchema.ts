import { z } from "zod";
import { GARMENT_KINDS, STYLE_PRESETS } from "@/lib/constants";

/**
 * One thing in the Library that can be loaded (CLO's Library window): a garment, a model, an avatar or a recent project. Checked when it is dropped, as a drag can bring anything in.
 */
export const libraryItemSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("garment"), garment: z.enum(GARMENT_KINDS) }),
  z.object({ type: z.literal("preset"), slug: z.enum(STYLE_PRESETS.map((preset) => preset.slug) as [string, ...string[]]) }),
  z.object({ type: z.literal("avatar"), body: z.enum(["body", "form"]), gender: z.enum(["female", "male"]) }),
  z.object({ type: z.literal("project"), name: z.string().min(1) }),
]);

export type LibraryItem = z.infer<typeof libraryItemSchema>;
