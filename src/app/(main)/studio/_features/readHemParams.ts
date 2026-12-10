import { z } from "zod";
import { LADDER_RUNGS } from "@/lib/photo/ladderRungs";
import type { HemPosition } from "@/types/photo";

const hemParamsSchema = z.object({ hemRung: z.enum([...LADDER_RUNGS, "floor"]), hemShare: z.coerce.number().min(0).max(1) });

/** Where a photo showed the hem on the body (`?hemRung=knee&hemShare=0.4`, made by `studioSpecHref`); null when missing or not valid. */
export function readHemParams(params: Record<string, string | string[] | undefined>): HemPosition | null {
  const parsed = hemParamsSchema.safeParse(params);
  if (!parsed.success) return null;
  const { hemRung, hemShare } = parsed.data;
  return hemRung === "floor" ? { rung: "ankle", share: 1, isFloor: true } : { rung: hemRung, share: hemShare };
}
