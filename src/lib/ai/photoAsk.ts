import "server-only";
import type { ReaderAsk } from "@/types/ai";
import type { EncodedPhoto } from "./readImageField";
import { teePhotoReadingSchema } from "./schema/teePhotoReadingSchema";
import { TEE_PHOTO_PROMPT } from "./teePhotoPrompt";

/** What a reader is asked about a garment photo: the style choices of `teePhotoReadingSchema`, never geometry. */
export function photoAsk(photo: EncodedPhoto): ReaderAsk {
  return { system: TEE_PHOTO_PROMPT, text: "Read this garment.", schema: teePhotoReadingSchema, photo };
}
