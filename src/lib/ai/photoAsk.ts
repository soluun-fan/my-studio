import "server-only";
import type { ReaderAsk } from "@/types/ai";
import type { EncodedPhoto } from "./readImageField";
import { coreAskSchema } from "./schema/coreAskSchema";
import { TEE_PHOTO_PROMPT } from "./teePhotoPrompt";

/**
 * What a reader is asked about a garment photo: the core style choices of `teePhotoReadingSchema` (`coreAskSchema`), never geometry.
 * The whole reading in one answer was over Claude's grammar limit (400, 2026-12-23): the extras (`extrasAsk`, D-87) and the
 * decorations (`decorationsAsk`, D-86) are asked beside it. `tests/ai/askedGrammar` keeps each from growing.
 */
export function photoAsk(photo: EncodedPhoto): ReaderAsk {
  return { system: TEE_PHOTO_PROMPT, text: "Read this garment.", schema: coreAskSchema, photo };
}
