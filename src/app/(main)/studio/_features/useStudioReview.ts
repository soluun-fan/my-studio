"use client";

import { useMemo, useSyncExternalStore } from "react";
import { photoReviewSchema } from "@/lib/photo/photoReviewSchema";
import { STUDIO_REVIEW_KEY } from "@/lib/photo/studioReviewKey";
import type { PhotoReview } from "@/types/photo";

const stays = () => () => undefined;

/** The reading the home page left in this tab with the photo, checked; null when there is none or it does not check out. */
export function useStudioReview(isWanted: boolean): PhotoReview | null {
  const saved = useSyncExternalStore(stays, () => (isWanted ? sessionStorage.getItem(STUDIO_REVIEW_KEY) : null), () => null);
  return useMemo(() => {
    if (!saved) return null;
    try {
      const parsed = photoReviewSchema.safeParse(JSON.parse(saved));
      return parsed.success ? parsed.data : null;
    } catch {
      return null;
    }
  }, [saved]);
}
