import { GARMENT_MASK } from "./garmentMaskValues";
import type { GarmentMask } from "@/types/photo";

/** The segmenter's class names for the garment and for bare skin, as its model names them (`getLabels()`, checked 2026-12-20). */
const GARMENT_LABEL = "clothes", SKIN_LABEL = "body-skin";

/**
 * A segmenter's category mask (one class index per pixel, `width` × `height`) as a `GarmentMask`. The class numbers are found
 * by name in `labels`, never assumed; null when the model names no clothes class.
 */
export function maskOfCategories(categories: Uint8Array, width: number, height: number, labels: readonly string[]): GarmentMask | null {
  const garment = labels.indexOf(GARMENT_LABEL), skin = labels.indexOf(SKIN_LABEL);
  if (garment < 0 || categories.length !== width * height) return null;
  const pixels = new Uint8Array(categories.length);
  for (let k = 0; k < categories.length; k++) {
    pixels[k] = categories[k] === garment ? GARMENT_MASK.garment : categories[k] === skin ? GARMENT_MASK.skin : GARMENT_MASK.other;
  }
  return { width, height, pixels };
}
