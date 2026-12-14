import "server-only";
import type { TeePhotoReading } from "@/types/ai";
import { AiError } from "./AiError";
import { readGarment } from "./readGarment";
import type { EncodedPhoto } from "./readImageField";
import { teePhotoReadingSchema } from "./schema/teePhotoReadingSchema";
import { TRY_ON_PROMPT } from "./tryOnPrompt";

/**
 * The try-on check: the vision model sees the customer's photo, then Uran's 3D model wearing the garment sewn from `firstReading`,
 * and returns the corrected reading the pattern is drafted from; its `details` name what the photo shows that Uran cannot draft yet. Like the first reading, it only chooses style values: every
 * centimetre still comes from the studio's own drafting code.
 */
export async function checkTryOn(photo: EncodedPhoto, worn: EncodedPhoto, firstReading: TeePhotoReading, signal?: AbortSignal): Promise<TeePhotoReading> {
  const ask = `Image 1: the customer's photo. Image 2: the 3D model wearing the garment as first read. The earlier reading: ${JSON.stringify(firstReading)}. Return the corrected reading of the garment in image 1.`;
  const output = await readGarment([photo, worn], { prompt: TRY_ON_PROMPT, schema: teePhotoReadingSchema, ask }, signal);
  const reading = teePhotoReadingSchema.safeParse(output);
  if (!reading.success) throw new AiError("unreadable", 502);
  return reading.data;
}
