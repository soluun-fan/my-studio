import type { PhotoReview } from "@/types/photo";
import { STUDIO_REVIEW_KEY } from "./studioReviewKey";

/**
 * Leaves the photo's reading in this tab's storage for the studio's review, or clears an older one (`null`: a garment the review
 * does not cover). Nothing happens when the browser will not keep it.
 */
export function keepStudioReview(review: PhotoReview | null): void {
  try {
    if (review) sessionStorage.setItem(STUDIO_REVIEW_KEY, JSON.stringify(review));
    else sessionStorage.removeItem(STUDIO_REVIEW_KEY);
  } catch {
    // The review is a help, not needed to open the studio.
  }
}
