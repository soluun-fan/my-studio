import "server-only";
import type { TeePhotoReading } from "@/types/ai";
import { AiError } from "./AiError";
import { readGarment } from "./readGarment";
import type { EncodedPhoto } from "./readImageField";
import { teePhotoReadingSchema } from "./schema/teePhotoReadingSchema";
import { TEE_PHOTO_PROMPT } from "./teePhotoPrompt";

/**
 * First reading of a garment photo: its style, named lengths and cloth. In the studio this only dresses the model; the pattern is
 * drafted after `checkTryOn` has compared the worn garment with the photo.
 */
export async function analyseTeePhoto(photo: EncodedPhoto, signal?: AbortSignal): Promise<TeePhotoReading> {
  const output = await readGarment([photo], { prompt: TEE_PHOTO_PROMPT, schema: teePhotoReadingSchema, ask: "Read this garment." }, signal);
  const reading = teePhotoReadingSchema.safeParse(output);
  if (!reading.success) throw new AiError("unreadable", 502);
  return reading.data;
}
