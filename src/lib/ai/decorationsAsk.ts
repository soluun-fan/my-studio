import "server-only";
import type { ReaderAsk } from "@/types/ai";
import { DECORATIONS_PROMPT } from "./decorationsPrompt";
import type { EncodedPhoto } from "./readImageField";
import { decorationsAskSchema } from "./schema/decorationsAskSchema";

/** What a reader is asked about a photo's decorations (D-86), apart from the reading so neither answer's grammar grows past Claude's limit. */
export function decorationsAsk(photo: EncodedPhoto): ReaderAsk {
  return { system: DECORATIONS_PROMPT, text: "List this garment's decorations.", schema: decorationsAskSchema, photo };
}
