"use client";

import { useState } from "react";
import type { PhotoReview, PhotoReviewItem, ReviewField } from "@/types/photo";

export type ReviewRow = PhotoReviewItem & { isToCheck: boolean };

/**
 * The photo review's rows: a guessed, low-confidence or split (two readings disagreed) choice is to be checked until the user says it looks right or changes it
 * with the studio's own controls (`current`: each field's value now, compared with its value when the studio opened).
 */
export function usePhotoReview(review: PhotoReview | null, current: Record<ReviewField, string | number>) {
  const [opened] = useState(current);
  const [confirmed, setConfirmed] = useState<ReviewField[]>([]);
  const rows: ReviewRow[] = (review?.items ?? []).map((item) => {
    const isDoubtful = item.note === "guessed" || item.note === "split" || item.confidence === "low";
    const isChecked = confirmed.includes(item.field) || current[item.field] !== opened[item.field];
    return { ...item, isToCheck: isDoubtful && !isChecked };
  });
  const confirm = (field: ReviewField) => setConfirmed((fields) => (fields.includes(field) ? fields : [...fields, field]));
  return { rows, toCheck: rows.filter((row) => row.isToCheck).length, confirm };
}
