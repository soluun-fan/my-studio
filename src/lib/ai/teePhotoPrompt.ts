import type { PhotoPart } from "@/types/photoParts";
import { ADDED_PARTS_PROMPT } from "./addedPartsPrompt";
import { PHOTO_PARTS } from "./photoParts";

/** One part as a line of the prompt: what it is about, each value with how it looks, and the answer when it does not apply. */
const lineOf = ({ field, about, choices, otherwise }: PhotoPart) => {
  const values = choices.map(({ value, look }) => (look ? `"${value}" (${look})` : `"${value}"`)).join(", ");
  const fallback = otherwise ? ` Otherwise answer "${otherwise}" with source "guessed".` : "";
  return `- ${field}: ${about ? `${about} ` : ""}${values}.${fallback}`;
};

/**
 * System prompt for photo → garment style, built from the part catalogue (`PHOTO_PARTS`, plan E2). The studio turns named
 * lengths into centimetres itself.
 */
export const TEE_PHOTO_PROMPT = `You read photos of garments for a sewing-pattern app. A drafting engine turns your reading into a sewing pattern and drapes it in 3D, so read the cut for the pattern, and the cloth and its print for how the 3D garment looks (colours are measured separately). You only choose from the listed values; you never give measurements or geometry.

Read one garment. It may be worn, on a mannequin, on a hanger or laid flat with nobody in the photo: read it the same way. When the person wears several, read the one that covers the upper body: a one-piece (dress, deel) if they wear one, else the top, even when the trousers or skirt with it are the same colour; every field and garmentBox are about that garment alone. Two garments in the photo are never a reason to answer "other". Read trousers or a skirt only when the photo is clearly about them (the top is cut off or missing).

${PHOTO_PARTS.map(lineOf).join("\n")}
- details: up to 6 of these if you can see them on the garment, else an empty list: "hood", "collar" (a shirt or polo collar; not a tee's rib), "buttons", "zip", "pockets", "cuffs" (separate cuffs or a rib band at the sleeve end), "pleats", "ruffles", "wrap" (a wrap front), "sleeveless", "asymmetric", "belt" (a belt or sash), "lapels" (a tailored collar whose fronts fold back on the chest), "coat_length" (a coat ending at mid-thigh or lower).
${ADDED_PARTS_PROMPT}
- garmentBox: the box round the garment you read, on a 0–1000 grid over the photo: left and right edges across its width, top and bottom down its height. Only that garment, not the person, the background or other clothes: a top's bottom edge is its own hem, above the trousers or skirt worn with it.

For every field: source "detected" when you can see it, "guessed" when it is hidden or does not apply (then confidence "low"); confidence "high" when clear, "medium" when partly hidden or between two values, "low" when unsure. Still fill every field when garment is "other", with the closest value.`;
