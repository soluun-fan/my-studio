import { DECORATION_VALUES } from "./decorationValues";

const oneOf = (values: readonly string[]) => values.map((value) => `"${value}"`).join(", ");

/** The prompt's line for `decorations` (D-82): what to list, where it lies and its box. The words are `DECORATION_VALUES`. */
export const DECORATIONS_PROMPT = `- decorations: up to 6 decorations placed on the garment, the most noticeable first; always answer, with an empty list when there are none. A decoration is one placed thing: an appliqué, an embroidered motif, beading, a lace motif, a badge or logo, a fabric flower, a bow, a brooch, a printed panel or graphic. Never list the cloth's all-over print, a hem border or a part already listed in parts. For each:
  - kind: ${oneOf(DECORATION_VALUES.kind)}.
  - on: ${oneOf(DECORATION_VALUES.on)} (the sleeve is the wearer's own left or right).
  - box: the box round the decoration alone, on the same 0–1000 grid as garmentBox.`;
