import "server-only";
import type { PhotoReader, TeePhotoReading } from "@/types/ai";
import { firstAnswer } from "./firstAnswer";
import type { EncodedPhoto } from "./readImageField";
import { teePhotoReadingSchema } from "./schema/teePhotoReadingSchema";
import { withReadableDecorations } from "./withReadableDecorations";
import { withReadableParts } from "./withReadableParts";

/**
 * Tries each reader in turn (`firstAnswer`). A reader that fails, hits its limit or gives an answer the schema rejects passes the photo to
 * the next; the first valid reading wins. Cancelling stops at once.
 */
export async function readWithFallback(readers: PhotoReader[], photo: EncodedPhoto, signal?: AbortSignal): Promise<TeePhotoReading> {
  const check = (raw: unknown) => { const reading = teePhotoReadingSchema.safeParse(withReadableDecorations(withReadableParts(raw))); return reading.success ? reading.data : null; };
  return firstAnswer(readers.map((reader) => (stop?: AbortSignal) => reader.read(photo, stop)), check, signal);
}
