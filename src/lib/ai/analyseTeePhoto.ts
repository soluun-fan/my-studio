import "server-only";
import type { PhotoReadings } from "@/types/ai";
import { photoReaders } from "./photoReaders";
import type { EncodedPhoto } from "./readImageField";
import { readTwice } from "./readTwice";
import { readWithFallback } from "./readWithFallback";

/**
 * Reads garment style from a photo with the first reader that answers (Claude → Gemini → Groq → local Ollama), twice at once:
 * a reader's answer wobbles between runs on hard photos (wool or poplin, satin or silk), so the studio asks about each choice the
 * two readings disagree on instead of guessing (`splitReview`).
 */
export async function analyseTeePhoto(photo: EncodedPhoto, signal?: AbortSignal): Promise<PhotoReadings> {
  const readers = photoReaders();
  const { first, second } = await readTwice((stop) => readWithFallback(readers, photo, stop), signal);
  return { reading: first, second };
}
