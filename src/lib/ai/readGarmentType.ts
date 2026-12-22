import "server-only";
import type { PhotoReader, TeePhotoReading } from "@/types/ai";
import { firstAnswer } from "./firstAnswer";
import type { EncodedPhoto } from "./readImageField";
import { garmentTypeAskSchema } from "./schema/garmentTypeAskSchema";

/**
 * The garment in everyday words (D-88) from the first reader whose answer reads (`firstAnswer`, as the reading's own chain). Never
 * throws: every reader failing, or the request cancelled, is no type, and the photo opens from `garment` alone, as before.
 */
export async function readGarmentType(readers: PhotoReader[], photo: EncodedPhoto, signal?: AbortSignal): Promise<Pick<TeePhotoReading, "garmentType">> {
  const check = (raw: unknown) => { const read = garmentTypeAskSchema.safeParse(raw); return read.success ? read.data : null; };
  try {
    return await firstAnswer(readers.map((reader) => (stop?: AbortSignal) => reader.read(photo, stop)), check, signal);
  } catch {
    return {};
  }
}
