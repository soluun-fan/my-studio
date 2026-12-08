import { z } from "zod";

/**
 * The design choices the engine can draft today, using the SPEC §6.1 DesignSpec value names.
 * Options the engine cannot draft yet are left out, so a design that uses them fails validation
 * instead of being guessed (CLAUDE rule 6). Grows module by module through M1.
 */
export const dressDesignSchema = z.object({
  garment: z.enum(["dress", "skirt"]).default("dress"),
  fabric: z.enum(["light_woven", "medium_woven", "heavy_woven"]),
  fit: z.enum(["fitted", "semi_fitted", "relaxed"]),
  sleeve: z.enum(["sleeveless", "short", "elbow", "three_quarter", "long"]),
  skirt: z.enum(["straight", "half_circle", "full_circle", "gathered"]),
  length: z.enum(["mini", "knee", "midi", "ankle", "floor"]),
  closure: z.enum(["center_back_zip", "side_zip"]),
});
