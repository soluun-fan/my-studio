import { z } from "zod";
import type { PhotoReview } from "@/types/photo";

/** Checks the photo review the home page left in this tab before the studio shows it. */
export const photoReviewSchema: z.ZodType<PhotoReview> = z.object({
  items: z.array(z.object({
    field: z.enum(["fit", "neckline", "skirt", "sleeve", "length", "fabric", "print"]),
    confidence: z.enum(["high", "medium", "low"]),
    note: z.enum(["measured", "detected", "estimated", "guessed"]),
  })).max(7),
  quality: z.enum(["not_worn", "not_front", "unseen_body", "leaning", "turned", "hem_cut_off", "hem_unseen"]).nullable(),
  isPersonFound: z.boolean(),
});
