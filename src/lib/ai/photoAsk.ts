import "server-only";
import type { ReaderAsk } from "@/types/ai";
import type { EncodedPhoto } from "./readImageField";
import { teePhotoReadingSchema } from "./schema/teePhotoReadingSchema";
import { TEE_PHOTO_PROMPT } from "./teePhotoPrompt";

/**
 * The answer a reader is held to: the reading without the decorations list (D-82). With six boxed decorations the structured
 * answer's grammar grew past what Claude accepts ("The compiled grammar is too large", 400), and every photo failed as
 * unreadable; decorations are asked in a request of their own (`decorationsAsk`, D-86). `tests/ai/askedGrammar` keeps this from growing.
 */
// The garment in everyday words (D-87) is parsed with the reading but not asked here: it belongs with the extras, out of the core grammar.
const ASKED_SCHEMA = teePhotoReadingSchema.omit({ decorations: true, garmentType: true });

/** What a reader is asked about a garment photo: the style choices of `teePhotoReadingSchema`, never geometry. */
export function photoAsk(photo: EncodedPhoto): ReaderAsk {
  return { system: TEE_PHOTO_PROMPT, text: "Read this garment.", schema: ASKED_SCHEMA, photo };
}
