import { z } from "zod";
import type { PhotoLower } from "@/types/photoLower";

const lowerParamsSchema = z.object({
  lower: z.enum(["trousers", "jeans", "skirt", "shorts"]),
  lowerFit: z.enum(["slim", "regular", "wide"]).catch("regular"),
  lowerLength: z.enum(["short", "medium", "long"]).catch("long"),
  lowerHex: z.string().regex(/^#[0-9a-f]{6}$/i).transform((hex) => hex.toLowerCase()).optional().catch(undefined),
});

/** What a photo showed worn below the top (`?lower=jeans&lowerFit=&lowerLength=&lowerHex=`, made by `withLowerHref`); undefined without a valid kind. */
export function readLowerParams(params: Record<string, string | string[] | undefined>): PhotoLower | undefined {
  const parsed = lowerParamsSchema.safeParse(params);
  if (!parsed.success) return undefined;
  const { lower, lowerFit, lowerLength, lowerHex } = parsed.data;
  return { kind: lower, fit: lowerFit, length: lowerLength, ...(lowerHex && { hex: lowerHex }) };
}
