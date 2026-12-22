import type { PhotoCrops } from "@/types/prints";
import { STUDIO_CROPS_KEY } from "./studioCropsKey";

/**
 * Leaves the pictures cut from a photo (D-79) in this tab's storage for the studio, which puts them in the design, or clears older
 * ones when there are none. Nothing happens when the browser will not keep them: they are a help, not needed to open the studio.
 */
export function keepStudioCrops(crops: PhotoCrops): void {
  try {
    if (crops.tile || crops.badge || crops.decorations?.length) sessionStorage.setItem(STUDIO_CROPS_KEY, JSON.stringify(crops));
    else sessionStorage.removeItem(STUDIO_CROPS_KEY);
  } catch {
    // Storage full or blocked.
  }
}
