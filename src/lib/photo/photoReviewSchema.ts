import { z } from "zod";
import type { PhotoReview } from "@/types/photo";

const share = z.number().min(-0.5).max(1.5);

/** Checks the photo review the home page left in this tab before the studio shows it. */
export const photoReviewSchema: z.ZodType<PhotoReview> = z.object({
  items: z.array(z.object({
    field: z.enum(["fit", "neckline", "skirt", "sleeve", "length", "fabric", "print", "belt"]),
    confidence: z.enum(["high", "medium", "low"]),
    note: z.enum(["measured", "detected", "estimated", "guessed"]),
  })).max(8),
  quality: z.enum(["not_worn", "not_front", "unseen_body", "leaning", "turned", "hem_cut_off", "hem_unseen"]).nullable(),
  isPersonFound: z.boolean(),
  guides: z.object({
    ladder: z.object({ shoulder: share, hipJoint: share, knee: share, ankle: share }).partial(),
    arm: z.array(z.object({ x: share, y: share })).length(3),
    hemY: share.nullable(),
    sleeveAt: z.number().min(0).max(2).nullable(),
  }).optional(),
});
