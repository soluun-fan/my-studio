import type { ClothesMask } from "@/types/photo";
import { loadClothesSegmenter } from "./loadClothesSegmenter";

/** The segmenter's number for clothes. */
const CLOTHES = 4;
/** A mask with less than this share of clothes found nothing worth measuring by: the colour scan is used instead. */
const MIN_SHARE = 0.02;
/**
 * How long (ms) a photo waits for the model. It is asked for as soon as a photo is chosen (`readPhotoToStudio`), so this is only
 * reached on a slow connection; without the mask, lengths come from the far weaker colour scan (2026-12-22).
 */
const LOAD_MS = 12_000;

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
      new Promise<null>((resolve) => { timer = setTimeout(() => resolve(null), LOAD_MS); }),
    ]);
    if (!segmenter) return null;
    const result = segmenter.segment(image);
    const categories = result.categoryMask?.getAsUint8Array().slice();
    const width = result.categoryMask?.width ?? 0, height = result.categoryMask?.height ?? 0;
    result.close();
    if (!categories || width !== image.width || height !== image.height) return null;
    const isClothes = categories.map((category) => (category === CLOTHES ? 1 : 0));
    const share = isClothes.reduce((sum, value) => sum + value, 0) / isClothes.length;
    return share >= MIN_SHARE ? { isClothes, isFigure: categories.map((category) => (category ? 1 : 0)), width, height } : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
