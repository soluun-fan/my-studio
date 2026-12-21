"use client";

import { useState } from "react";
import { stableJson } from "@/lib/format/stableJson";
import type { AddedPart, AddedPartId } from "@/types/addedPart";
import type { PhotoReview } from "@/types/photo";

export type PhotoPartRow = { part: AddedPart; confidence: "high" | "medium" | "low"; isToCheck: boolean };

/**
 * The parts of the garment that were read from its photo. One the reader was not sure of is to be checked until the user says it
 * looks right or reshapes it. A part taken off leaves the list; undo brings it back.
 */
export function usePhotoParts(review: PhotoReview | null, parts: AddedPart[] = []) {
  const [opened] = useState(parts);
  const [confirmed, setConfirmed] = useState<AddedPartId[]>([]);
  const rows = parts.filter(({ source }) => source === "photo").map((part): PhotoPartRow => {
    const confidence = review?.parts?.find(({ id }) => id === part.id)?.confidence ?? "medium", before = opened.find(({ id }) => id === part.id);
    return { part, confidence, isToCheck: confidence === "low" && !confirmed.includes(part.id) && (!before || stableJson(before) === stableJson(part)) };
  });
  return { rows, toCheck: rows.filter(({ isToCheck }) => isToCheck).length, confirm: (id: AddedPartId) => setConfirmed((ids) => [...ids, id]) };
}

export type PhotoParts = ReturnType<typeof usePhotoParts>;
