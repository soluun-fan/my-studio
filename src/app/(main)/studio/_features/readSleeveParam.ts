import { z } from "zod";

const sleeveParamSchema = z.object({ sleeveAt: z.coerce.number().min(0).max(2) });

/** Where a photo showed the sleeves end on the arm (`?sleeveAt=0.8`: 0 shoulder, 1 elbow, 2 wrist); null when missing or not valid. */
export function readSleeveParam(params: Record<string, string | string[] | undefined>): number | null {
  const parsed = sleeveParamSchema.safeParse(params);
  return parsed.success ? parsed.data.sleeveAt : null;
}
