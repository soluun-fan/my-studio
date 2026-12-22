import { z } from "zod";
import { ADDED_PART_VALUES } from "@/lib/ai/addedPartValues";
import { GARMENT_TYPES } from "@/lib/ai/garmentTypes";
import { ADDED_PART_LIMITS } from "@/lib/pattern/addedPartLimits";
import type { PhotoReview } from "@/types/photo";
import { decorationFrameSchema } from "./decorationFrameSchema";

const share = z.number().min(-0.5).max(1.5);

/** Checks the photo review the home page left in this tab before the studio shows it. */
export const photoReviewSchema: z.ZodType<PhotoReview> = z.object({
  items: z.array(z.object({
    field: z.enum(["fit", "neckline", "skirt", "sleeve", "length", "fabric", "print", "belt", "trim", "buttons", "cuff", "trimWidth", "sashPattern", "beltKind", "lower", "motif"]),
    confidence: z.enum(["high", "medium", "low"]),
    note: z.enum(["measured", "detected", "estimated", "guessed", "split"]),
    other: z.union([z.string().max(40), z.number().finite()]).optional(),
  })).max(17),
  quality: z.enum(["not_worn", "not_front", "unseen_body", "leaning", "turned", "hem_cut_off", "hem_unseen"]).nullable(),
  isPersonFound: z.boolean(),
  guides: z.object({
    ladder: z.object({ shoulder: share, hipJoint: share, knee: share, ankle: share }).partial(),
    arm: z.array(z.object({ x: share, y: share })).length(3),
    hemY: share.nullable(),
    sleeveAt: z.number().min(0).max(2).nullable(),
  }).optional(),
  parts: z.array(z.object({ id: z.templateLiteral(["part-", z.number().int().positive()]), confidence: z.enum(ADDED_PART_VALUES.confidence) })).max(ADDED_PART_LIMITS.most).optional(),
  lower: z.enum(["trousers", "jeans", "skirt", "shorts"]).optional(),
  leftOut: z.array(z.enum(ADDED_PART_VALUES.name)).max(8).optional(),
  body: decorationFrameSchema.optional().catch(undefined),
  garmentType: z.enum(GARMENT_TYPES).optional().catch(undefined),
});
