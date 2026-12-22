import "server-only";
import type { PhotoReader, TeePhotoReading } from "@/types/ai";
import { firstAnswer } from "./firstAnswer";
import type { EncodedPhoto } from "./readImageField";
import { decorationsReadingSchema } from "./schema/decorationsReadingSchema";
import { withReadableDecorations } from "./withReadableDecorations";

type Decorations = NonNullable<TeePhotoReading["decorations"]>;

/**
 * The photo's decorations (D-86) from the first reader whose answer reads (`firstAnswer`, as the reading's own chain), the odd entry
 * dropped (`withReadableDecorations`). Never throws: every reader failing, or the request cancelled, is no decorations, so the reading
 * beside it is still returned.
 */
export async function readDecorations(readers: PhotoReader[], photo: EncodedPhoto, signal?: AbortSignal): Promise<Decorations> {
  const check = (raw: unknown) => {
    const answer = withReadableDecorations(raw);
    if (!answer || typeof answer !== "object" || !("decorations" in answer)) return null;
    const read = decorationsReadingSchema.safeParse(answer.decorations);
    return read.success ? (read.data ?? []) : null;
  };
  try {
    return await firstAnswer(readers.map((reader) => (stop?: AbortSignal) => reader.read(photo, stop)), check, signal);
  } catch {
    return [];
  }
}
