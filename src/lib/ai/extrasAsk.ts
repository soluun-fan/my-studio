import "server-only";
import type { ReaderAsk } from "@/types/ai";
import { EXTRAS_PHOTO_PROMPT } from "./extrasPhotoPrompt";
import type { EncodedPhoto } from "./readImageField";
import { extrasAskSchema } from "./schema/extrasAskSchema";

/** What a reader is asked about a photo's trims, deel parts, what is worn below and sewn-on parts (D-87), apart from the core reading. */
export function extrasAsk(photo: EncodedPhoto): ReaderAsk {
  return { system: EXTRAS_PHOTO_PROMPT, text: "Read this garment's trims and parts.", schema: extrasAskSchema, photo };
}
