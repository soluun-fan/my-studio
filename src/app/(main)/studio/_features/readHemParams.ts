import { z } from "zod";
import { LADDER_RUNGS } from "@/lib/photo/ladderRungs";
import type { HemPosition } from "@/types/photo";

const positionSchema = z.object({ rung: z.enum([...LADDER_RUNGS, "floor"]), share: z.coerce.number().min(0).max(1) });

/**
 * Where a photo showed the hem on the body (`?hemRung=knee&hemShare=0.4`, made by `studioSpecHref`), or with `prefix` "top" a
 * skirt's or trousers' waistband top (`?topRung=&topShare=`); null when missing or not valid.
 */
export function readHemParams(params: Record<string, string | string[] | undefined>, prefix: "hem" | "top" = "hem"): HemPosition | null {
  const parsed = positionSchema.safeParse({ rung: params[`${prefix}Rung`], share: params[`${prefix}Share`] });
  if (!parsed.success) return null;
  const { rung, share } = parsed.data;
  return rung === "floor" ? { rung: "ankle", share: 1, isFloor: true } : { rung, share };
}
