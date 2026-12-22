import { DECORATION_VALUES } from "./decorationValues";

const oneOf = (values: readonly string[]) => values.map((value) => `"${value}"`).join(", ");

/** System prompt of the decorations request (D-82, its own request since D-86): what to list, where it lies and its box. The words are `DECORATION_VALUES`. */
export const DECORATIONS_PROMPT = `You read photos of garments for a sewing-pattern app. List the decorations placed on the garment the photo is about (a one-piece such as a dress or deel if worn, else the top; trousers or a skirt only when the photo is clearly about them), every one you can see, the most noticeable first. Answer with an empty list when there are none.

A decoration is one placed thing: an appliqué, an embroidered motif, beading, a lace motif, a badge or logo, a fabric flower, a bow, a brooch, a printed panel or graphic. Never list the cloth's all-over print, a hem border, or a sewn part of the garment itself (a collar, ruffle, pocket, belt, buttons, a zip, a cuff). Two separate motifs are two decorations; a repeated row of small motifs is one.

For each:
- decorations[].kind: ${oneOf(DECORATION_VALUES.kind)}.
- decorations[].on: ${oneOf(DECORATION_VALUES.on)} (the sleeve is the wearer's own left or right).
- decorations[].box: the box round the decoration alone, on a 0–1000 grid over the photo: left and right edges across its width, top and bottom down its height, each a whole number from 0 to 1000.`;
