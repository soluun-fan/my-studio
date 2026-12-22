import "server-only";
import type { ReaderAsk } from "@/types/ai";
import { GARMENT_TYPE_PHOTO_PART } from "./garmentTypePhotoPart";
import { photoPartLine } from "./photoPartLine";
import type { EncodedPhoto } from "./readImageField";
import { garmentTypeAskSchema } from "./schema/garmentTypeAskSchema";

const PROMPT = `You read photos of garments for a sewing-pattern app. Name the garment in everyday words, choosing one listed value. When the person wears several, name the one that covers the upper body: a one-piece (dress, deel, jumpsuit) if they wear one, else the top; trousers or a skirt only when the photo is clearly about them.

${photoPartLine(GARMENT_TYPE_PHOTO_PART)}`;

/**
 * What a reader is asked for the garment in everyday words (D-88), beside the core reading and the extras: neither had room for it
 * under Claude's grammar limit (`tests/ai/askedGrammar`).
 */
export function garmentTypeAsk(photo: EncodedPhoto): ReaderAsk {
  return { system: PROMPT, text: "Name this garment.", schema: garmentTypeAskSchema, photo };
}
