import { z } from "zod";
import { FABRIC_IDS } from "@/lib/cloth/fabricIds";
import { FABRIC_PRINTS } from "@/lib/cloth/fabricPrints";
import { FABRIC_TUNING_RANGES } from "@/lib/cloth/fabricTuningRanges";
import type { PhotoLook } from "@/types/fabric";

const colour = z.string().regex(/^#[0-9a-f]{6}$/i).transform((hex) => hex.toLowerCase());
const { gsm, bendingLengthCm } = FABRIC_TUNING_RANGES;
const lookParamsSchema = z.object({
  fabric: z.enum(FABRIC_IDS),
  print: z.enum(FABRIC_PRINTS).default("plain"),
  hex: colour.optional(),
  printHex: colour.optional(),
  accent: colour.optional(),
  accentAt: z.enum(["neck", "sleeves", "waist", "body"]).optional(),
  gsm: z.coerce.number().min(gsm.min).max(gsm.max).optional().catch(undefined),
  bend: z.coerce.number().min(bendingLengthCm.min).max(bendingLengthCm.max).optional().catch(undefined),
});

/**
 * The fabric and colours from a `?fabric=&print=&hex=&printHex=&accent=&accentAt=&gsm=&bend=` link (made by `studioSpecHref` after
 * a photo). Undefined without a valid fabric; a weight or bending length outside the Property Editor's range is dropped.
 */
export function readLookParams(params: Record<string, string | string[] | undefined>): PhotoLook | undefined {
  const parsed = lookParamsSchema.safeParse(params);
  if (!parsed.success) return undefined;
  const { fabric, print, hex, printHex, accent, accentAt, gsm: weight, bend } = parsed.data;
  const tuning = { ...(weight ? { gsm: weight } : {}), ...(bend ? { bendingLengthCm: bend } : {}) };
  const look: PhotoLook = { fabric, print, fabricHex: hex ?? null, printHex: printHex ?? null, ...(weight || bend ? { tuning } : {}) };
  return accent && accentAt ? { ...look, accent: { hex: accent, at: accentAt } } : look;
}
