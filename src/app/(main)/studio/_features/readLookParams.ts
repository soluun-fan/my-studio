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
});

/** The fabric and colours from a `?fabric=&print=&hex=&printHex=` link (made by `studioSpecHref` after a photo). Undefined without a valid fabric. */
export function readLookParams(params: Record<string, string | string[] | undefined>): PhotoLook | undefined {
  const parsed = lookParamsSchema.safeParse(params);
  if (!parsed.success) return undefined;
  const { fabric, print, hex, printHex } = parsed.data;
  return { fabric, print, fabricHex: hex ?? null, printHex: printHex ?? null };
}
