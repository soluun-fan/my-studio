import { z } from "zod";
import { FABRIC_IDS } from "@/lib/cloth/fabricIds";
import { FABRIC_PRINTS } from "@/lib/cloth/fabricPrints";
import type { PhotoLook } from "@/types/fabric";

const colour = z.string().regex(/^#[0-9a-f]{6}$/i).transform((hex) => hex.toLowerCase());
const lookParamsSchema = z.object({
  fabric: z.enum(FABRIC_IDS),
  print: z.enum(FABRIC_PRINTS).default("plain"),
  hex: colour.optional(),
  printHex: colour.optional(),
  accent: colour.optional(),
  accentAt: z.enum(["neck", "sleeves", "waist", "body"]).optional(),
});

/** The fabric and colours from a `?fabric=&print=&hex=&printHex=&accent=&accentAt=` link (made by `studioSpecHref` after a photo). Undefined without a valid fabric. */
export function readLookParams(params: Record<string, string | string[] | undefined>): PhotoLook | undefined {
  const parsed = lookParamsSchema.safeParse(params);
  if (!parsed.success) return undefined;
  const { fabric, print, hex, printHex, accent, accentAt } = parsed.data;
  const look: PhotoLook = { fabric, print, fabricHex: hex ?? null, printHex: printHex ?? null };
  return accent && accentAt ? { ...look, accent: { hex: accent, at: accentAt } } : look;
}
