import "server-only";
import type { PhotoReadings } from "@/types/ai";
import { AI_SETTINGS } from "./aiSettings";
import { decorationReaders } from "./decorationReaders";
import { extrasReaders } from "./extrasReaders";
import { garmentTypeReaders } from "./garmentTypeReaders";
import { photoReaders } from "./photoReaders";
import { readDecorations } from "./readDecorations";
import { readExtras } from "./readExtras";
import { readGarmentType } from "./readGarmentType";
import type { EncodedPhoto } from "./readImageField";
import { readTwice } from "./readTwice";
import { readWithFallback } from "./readWithFallback";
import { settledWithin } from "./settledWithin";
import { withPhotoDecorationsRead } from "./withPhotoDecorationsRead";

/**
 * Reads garment style from a photo with the first reader that answers (Claude → Gemini → Groq → local Ollama). The core reading
 * is asked twice at once: a reader's answer wobbles between runs on hard photos (wool or poplin, satin or silk), so the studio asks
 * about each choice the two readings disagree on instead of guessing (`splitReview`). The extras (D-87) and the decorations (D-86)
 * are each asked once beside it, as one answer with everything is over Claude's grammar limit; their failing never fails the photo:
 * the extras' fields keep their defaults and the decorations are left out. The garment in everyday words (D-88) is a third small ask,
 * waited for as the extras. The extras and the type are laid over both readings.
 */
export async function analyseTeePhoto(photo: EncodedPhoto, signal?: AbortSignal): Promise<PhotoReadings> {
  const readers = photoReaders(), late = new AbortController(), stop = signal ? AbortSignal.any([signal, late.signal]) : late.signal;
  const decorations = readDecorations(decorationReaders(), photo, stop), extras = readExtras(extrasReaders(), photo, stop);
  const named = readGarmentType(garmentTypeReaders(), photo, stop);
  try {
    const { first, second } = await readTwice((cut) => readWithFallback(readers, photo, cut), signal);
    const [read, type, decorated] = await Promise.all([settledWithin(extras, AI_SETTINGS.extrasGraceMs, {}), settledWithin(named, AI_SETTINGS.extrasGraceMs, {}), withPhotoDecorationsRead(first, decorations, () => {})]);
    const extra = { ...read, ...type };
    return { reading: { ...decorated, ...extra }, second: second && { ...second, ...extra } };
  } finally {
    late.abort();
  }
}
