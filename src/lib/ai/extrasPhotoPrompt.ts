import { ADDED_PARTS_PROMPT } from "./addedPartsPrompt";
import { EXTRA_READING_FIELDS } from "./extraReadingFields";
import { PHOTO_PARTS } from "./photoParts";
import { photoPartLine } from "./photoPartLine";

const isExtra = (field: string) => (EXTRA_READING_FIELDS as readonly string[]).includes(field);

/**
 * System prompt of the extras request (D-87): the trims, a deel's own parts, what is worn below and the sewn-on parts, from the
 * part catalogue (`PHOTO_PARTS`) and `ADDED_PARTS_PROMPT`, asked beside the core reading (`TEE_PHOTO_PROMPT`).
 */
export const EXTRAS_PHOTO_PROMPT = `You read photos of garments for a sewing-pattern app. A drafting engine turns your reading into a sewing pattern and drapes it in 3D. Here you read a tee's hem and side slits, a trouser leg's line, the garment's trims, a deel's own parts, what is worn below a top and any pieces sewn on. You only choose from the listed values; you never give measurements or geometry.

Read one garment: a one-piece (dress, deel) if the person wears one, else the top; trousers or a skirt only when the photo is clearly about them. Every field is about that garment, except the ones about what is worn below it.

${PHOTO_PARTS.filter(({ field }) => isExtra(field)).map(photoPartLine).join("\n")}
${ADDED_PARTS_PROMPT}

For every field: source "detected" when you can see it, "guessed" when it is hidden or does not apply (then confidence "low"); confidence "high" when clear, "medium" when partly hidden or between two values, "low" when unsure. Fill every field even when it does not apply, with its "otherwise" value.`;
