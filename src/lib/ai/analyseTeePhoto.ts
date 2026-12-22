import "server-only";
import type { PhotoReadings } from "@/types/ai";
import { decorationReaders } from "./decorationReaders";
import { photoReaders } from "./photoReaders";
import { readDecorations } from "./readDecorations";
import type { EncodedPhoto } from "./readImageField";
import { readTwice } from "./readTwice";
import { readWithFallback } from "./readWithFallback";
import { withPhotoDecorationsRead } from "./withPhotoDecorationsRead";

/**
 * Reads garment style from a photo with the first reader that answers (Claude → Gemini → Groq → local Ollama), twice at once:
 * a reader's answer wobbles between runs on hard photos (wool or poplin, satin or silk), so the studio asks about each choice the
 * two readings disagree on instead of guessing (`splitReview`). The decorations are asked once, in a request of their own beside
 * them (D-86): its failing never fails the photo, it only leaves the decorations out.
 */
export async function analyseTeePhoto(photo: EncodedPhoto, signal?: AbortSignal): Promise<PhotoReadings> {
  const readers = photoReaders(), late = new AbortController(), stop = signal ? AbortSignal.any([signal, late.signal]) : late.signal;
  const decorations = readDecorations(decorationReaders(), photo, stop);
  try {
    const { first, second } = await readTwice((cut) => readWithFallback(readers, photo, cut), signal);
    return { reading: await withPhotoDecorationsRead(first, decorations, () => late.abort()), second };
  } finally {
    late.abort();
  }
}
