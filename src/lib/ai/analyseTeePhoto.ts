import "server-only";
import type { TeePhotoReading } from "@/types/ai";
import { photoReaders } from "./photoReaders";
import type { EncodedPhoto } from "./readImageField";
import { readWithFallback } from "./readWithFallback";

/** Reads garment style from a photo with the first reader that answers: Claude → Gemini → Groq → local Ollama. */
export async function analyseTeePhoto(photo: EncodedPhoto, signal?: AbortSignal): Promise<TeePhotoReading> {
  return readWithFallback(photoReaders(), photo, signal);
}
