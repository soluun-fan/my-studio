import type { TeePhotoReading } from "@/types/ai";
import type { PhotoReview } from "@/types/photo";
import type { PhotoLower } from "@/types/photoLower";

/** The photo review with a row for the garment put on below the top, and how sure the reader was of it; unchanged when there is none. */
export function withLowerReview(review: PhotoReview, lower: PhotoLower | null, { lowerGarment }: Pick<TeePhotoReading, "lowerGarment">): PhotoReview {
  if (!lower) return review;
  return { ...review, items: [...review.items, { field: "lower", confidence: lowerGarment?.confidence ?? "medium", note: "detected" }], lower: lower.kind };
}
