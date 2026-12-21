import type { ClothesMask } from "@/types/photo";
import { loadClothesSegmenter } from "./loadClothesSegmenter";

/** The segmenter's number for clothes. */
const CLOTHES = 4;
/** A mask with less than this share of clothes found nothing worth measuring by: the colour scan is used instead. */
const MIN_SHARE = 0.02;

/**
 * Which pixels of the (sampled) photo are clothes, at its own size; null when the model cannot load or sees almost no clothes,
 * so the caller falls back to following the garment's colour.
 */
export async function segmentClothes(image: ImageData): Promise<ClothesMask | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    // Measurements are optional: a slow model download must not hold up a valid AI reading.
    const segmenter = await Promise.race([
      loadClothesSegmenter(),
      new Promise<null>((resolve) => { timer = setTimeout(() => resolve(null), 5000); }),
    ]);
    if (!segmenter) return null;
    const result = segmenter.segment(image);
    const categories = result.categoryMask?.getAsUint8Array().slice();
    const width = result.categoryMask?.width ?? 0, height = result.categoryMask?.height ?? 0;
    result.close();
    if (!categories || width !== image.width || height !== image.height) return null;
    const isClothes = categories.map((category) => (category === CLOTHES ? 1 : 0));
    const share = isClothes.reduce((sum, value) => sum + value, 0) / isClothes.length;
    return share >= MIN_SHARE ? { isClothes, width, height } : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
