import { ADDED_PART_VALUES } from "./addedPartValues";

const oneOf = (values: readonly string[]) => values.map((value) => `"${value}"`).join(", ");
const { depth, fullness, tiers, confidence } = ADDED_PART_VALUES;

/** The prompt's line for `parts`: which sewn-on pieces to list, and how to tell gathers from flare. The words are `ADDED_PART_VALUES`. */
export const ADDED_PARTS_PROMPT = `- parts: up to 4 separate pieces of cloth sewn onto the garment that no field above names, the most noticeable first; always answer, with an empty list when there are none. Never list a rib neckband, a collar, an ordinary waistband, belt, cuff or hem, a gathered skirt from a waist seam, or a printed or woven pattern that only looks like one. For each:
  - name: "ruffle" (a strip gathered into the seam, small folds starting at the stitching), "tier" (a full-width gathered layer that carries the garment on downwards), "peplum" (a short skirt from the waist over the hips), "flounce" (smooth at the seam, waving only at its free edge), "cape_collar" (a wide flat collar lying over the shoulders), "bell_cuff" (a piece widening from the sleeve's end), "band" (a flat strip in another cloth or colour along an edge), "patch" (a flat piece sewn onto the front or back: a big pocket, badge or panel).
  - on, the edge it is sewn to: "neckline", "sleeve_hem", "waist", "hem"; or for a patch "front" or "back".
  - depth, how far it reaches from its seam: ${oneOf(depth)} (narrow: up to a hand's four fingers; medium: about a hand's length; deep: longer).
  - gather, how much it is gathered at the seam, and flare, how much wider its free edge is than its seam: ${oneOf(fullness)} each.
  - tiers, how many of it follow one below the other, each sewn to the one above: ${oneOf(tiers)}.
  - confidence: ${oneOf(confidence)} (low when it might be a print, a fold or a shadow).`;
