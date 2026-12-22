import type { PhotoCrops } from "@/types/prints";
import { STUDIO_CROPS_KEY } from "./studioCropsKey";

/** Keeps `crops`; false when the browser will not (storage full or blocked). */
function kept(crops: PhotoCrops): boolean {
  try {
    sessionStorage.setItem(STUDIO_CROPS_KEY, JSON.stringify(crops));
    return true;
  } catch {
    return false;
  }
}

/**
 * Leaves the pictures cut from a photo (D-79) in this tab's storage for the studio, which puts them in the design, or clears older
 * ones when there are none. With many decorations (no ceiling since D-86) that storage can fill: the later, less noticeable ones are
 * then left out, halving until the rest fits. Nothing happens when the browser will not keep any: they are a help, not needed to open the studio.
 */
export function keepStudioCrops(crops: PhotoCrops): void {
  try {
    if (!crops.tile && !crops.badge && !crops.decorations?.length) return sessionStorage.removeItem(STUDIO_CROPS_KEY);
    for (let count = crops.decorations?.length ?? 0; ; count = Math.floor(count / 2)) {
      if (kept({ ...crops, decorations: crops.decorations?.slice(0, count) })) return;
      if (count === 0) return;
    }
  } catch {
    // Storage blocked.
  }
}
