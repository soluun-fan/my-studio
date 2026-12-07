"use client";

import { useEffect, useState } from "react";
import { downscaleImage } from "./downscaleImage";

export type ChosenPhoto = { blob: Blob; previewUrl: string };

/**
 * One chosen photo, downscaled for upload, with a preview URL that is released when the photo changes.
 * `choose` resolves false when the file can't be opened as an image.
 */
export function usePhotoFile() {
  const [photo, setPhoto] = useState<ChosenPhoto | null>(null);

  useEffect(() => {
    if (!photo) return;
    return () => URL.revokeObjectURL(photo.previewUrl);
  }, [photo]);

  const choose = async (file: File): Promise<boolean> => {
    try {
      const blob = await downscaleImage(file);
      setPhoto({ blob, previewUrl: URL.createObjectURL(blob) });
      return true;
    } catch {
      return false;
    }
  };

  return { photo, choose, clear: () => setPhoto(null) };
}
