import "server-only";
import type { PhotoReader, TeePhotoReading } from "@/types/ai";
import { firstAnswer } from "./firstAnswer";
import type { EncodedPhoto } from "./readImageField";
import { extrasAskSchema } from "./schema/extrasAskSchema";
import { withReadableParts } from "./withReadableParts";

/**
 * The reading's extra fields (D-87) from the first reader whose answer reads in full (`firstAnswer`, as the core reading's chain), an
 * odd sewn-on part dropped (`withReadableParts`). Never throws: every reader failing, or the request cancelled, is nothing, and the
 * reading's own defaults stand.
 */
export async function readExtras(readers: PhotoReader[], photo: EncodedPhoto, signal?: AbortSignal): Promise<Partial<TeePhotoReading>> {
  const check = (raw: unknown) => { const read = extrasAskSchema.safeParse(withReadableParts(raw)); return read.success ? read.data : null; };
  try {
    return await firstAnswer(readers.map((reader) => (stop?: AbortSignal) => reader.read(photo, stop)), check, signal);
  } catch {
    return {};
  }
}
