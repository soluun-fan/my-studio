import { z } from "zod";
import type { DeelStyle } from "@/types/deelPattern";

const styleParamsSchema = z.object({
  flare: z.coerce.number().min(6).max(12).optional(),
  fitted: z.literal("1").optional(),
  cuff: z.literal("band").optional(),
  collar: z.literal("0").optional(),
  sash: z.literal("1").optional(),
  length: z.enum(["ankle", "mid_calf", "knee", "above_knee"]).optional(),
  trim: z.string().regex(/^#[0-9a-f]{6}$/i).transform((hex) => hex.toLowerCase()).optional(),
});
const KEYS = ["flare", "fitted", "cuff", "collar", "sash", "length", "trim"];

/** The deel style a photo link carries (`deelStyleParams`); null when the link has none or it does not parse. */
export function readDeelStyleParams(params: URLSearchParams): DeelStyle | null {
  if (!KEYS.some((key) => params.has(key))) return null;
  const parsed = styleParamsSchema.safeParse(Object.fromEntries(KEYS.filter((key) => params.has(key)).map((key) => [key, params.get(key)])));
  if (!parsed.success) return null;
  const { flare, fitted, cuff, collar, sash, length, trim } = parsed.data;
  return {
    hemFlare: flare ?? null,
    cuffBand: cuff === "band",
    collar: collar !== "0",
    fitted: fitted === "1",
    sash: sash === "1",
    length: length ?? null,
    trimHex: trim ?? null,
  };
}
