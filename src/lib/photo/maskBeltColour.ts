import type { ClothesMask, Pixels, PhotoPose } from "@/types/photo";
import { maskBeltPalette } from "./maskBeltPalette";

/**
 * The colour of a belt or sash round the waist (`pose` in the photo's pixels), from a clothes mask: the largest colour group of the
 * rows across the waist where another cloth than the garment's covers most of the row (`maskBeltPalette`). Null when there is none.
 */
export function maskBeltColour(pixels: Pixels, mask: ClothesMask, pose: PhotoPose): string | null {
  return maskBeltPalette(pixels, mask, pose)?.hex ?? null;
}
