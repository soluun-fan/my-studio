"use client";

import { useEffect, useRef } from "react";
import { STUDIO_PHOTO_KEY } from "@/lib/photo/studioPhotoKey";

/**
 * When the home page sent a deel photo here (kept in this tab's storage), hands it to `onPhoto` once, as a file, so it is
 * read as if it had been dropped on this page.
 */
export function useHomePhoto(isWanted: boolean, onPhoto: (file: File) => void) {
  const isDone = useRef(false);
  useEffect(() => {
    if (!isWanted || isDone.current) return;
    isDone.current = true;
    const dataUrl = sessionStorage.getItem(STUDIO_PHOTO_KEY);
    if (!dataUrl) return;
    fetch(dataUrl)
      .then((response) => response.blob())
      .then((blob) => onPhoto(new File([blob], "deel.jpg", { type: blob.type || "image/jpeg" })))
      .catch(() => undefined);
  }, [isWanted, onPhoto]);
}
