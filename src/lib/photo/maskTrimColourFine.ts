import type { ClothesMask, PhotoPose } from "@/types/photo";
import { maskTrimColour } from "./maskTrimColour";
import type { UpperBodyCrop } from "./upperBodyCrop";

/**
 * A deel's contrast edging colour (`maskTrimColour`) looked for in the finer crop of the upper body (`upperBodyCrop`), the scan's
 * clothes mask (`scanScale` of the photo) laid over it pixel by pixel, the pose (photo px) moved into it.
 */
export function maskTrimColourFine(crop: UpperBodyCrop, mask: ClothesMask, pose: PhotoPose, scanScale: number): string | null {
  const { pixels, left, top, zoom } = crop, isClothes = new Uint8Array(pixels.width * pixels.height);
  for (let y = 0; y < pixels.height; y++) {
    const my = Math.min(mask.height - 1, Math.floor((top + y / zoom) * scanScale));
    for (let x = 0; x < pixels.width; x++) {
      const mx = Math.min(mask.width - 1, Math.floor((left + x / zoom) * scanScale));
      isClothes[y * pixels.width + x] = mask.isClothes[my * mask.width + mx];
    }
  }
  const moved = Object.fromEntries(Object.entries(pose).map(([name, point]) => [name, { ...point, x: (point.x - left) * zoom, y: (point.y - top) * zoom }])) as PhotoPose;
  return maskTrimColour(pixels, { isClothes, width: pixels.width, height: pixels.height }, moved);
}
