import type { GarmentKind } from "@/types/pattern";
import type { PhotoReview } from "@/types/photo";

const SLEEVELESS: readonly GarmentKind[] = ["vest", "skirt", "pants"];

/**
 * The photo review as it stands for the garment now in the studio: a photo read as a tee and then opened as a хантааз
 * (one click, D-75) has no sleeve to ask about or drag on the photo.
 */
export function reviewForKind(review: PhotoReview | null, kind: GarmentKind): PhotoReview | null {
  if (!review || !SLEEVELESS.includes(kind)) return review;
  const items = review.items.filter((item) => item.field !== "sleeve");
  return { ...review, items, ...(review.guides ? { guides: { ...review.guides, sleeveAt: null } } : {}) };
}
