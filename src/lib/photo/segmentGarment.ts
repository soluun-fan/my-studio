import type { GarmentMask } from "@/types/photo";
import { loadClothesSegmenter } from "./loadClothesSegmenter";
import { maskOfCategories } from "./maskOfCategories";

/**
 * Which pixels of a picture (already shrunk for scanning) are clothes and which bare skin, by MediaPipe's segmenter in this browser.
 * Null when the model cannot load or run: the hem and sleeve are then followed from the garment's colour alone.
 */
export async function segmentGarment(picture: ImageBitmap | OffscreenCanvas): Promise<GarmentMask | null> {
  try {
    const segmenter = await loadClothesSegmenter();
    const result = segmenter.segment(picture);
    const categories = result.categoryMask;
    const mask = categories ? maskOfCategories(categories.getAsUint8Array(), categories.width, categories.height, segmenter.getLabels()) : null;
    result.close();
    return mask;
  } catch {
    return null;
  }
}
