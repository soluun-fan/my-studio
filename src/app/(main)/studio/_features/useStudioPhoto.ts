"use client";

import { useSyncExternalStore } from "react";
import { STUDIO_PHOTO_KEY } from "@/lib/photo/studioPhotoKey";

const stays = () => () => undefined;

/** The photo the home page left in this tab for the studio (a data URL), or null: none, or the page is still drawn on the server. */
export function useStudioPhoto(isWanted: boolean): string | null {
  return useSyncExternalStore(stays, () => (isWanted ? sessionStorage.getItem(STUDIO_PHOTO_KEY) : null), () => null);
}
