import { polylineLength } from "@/lib/pattern/polylineLength";
import type { GarmentDesign } from "@/types/garment";
import type { SeamFit, SeamLength } from "@/types/sewing";
import { draftSeamId } from "./draftSeamId";

/** Below this (cm) two sides are the same length. */
const MATCHED_CM = 0.1;
/** A side up to this share longer is eased in; more is gathered, and a side this much shorter is stretched (a band). */
const EASED_SHARE = 0.05;

const fitOf = (a: number, b: number): SeamFit => {
  if (Math.abs(a - b) < MATCHED_CM) return "matched";
  const longer = Math.max(a, b), shorter = Math.min(a, b);
  if (longer <= shorter * (1 + EASED_SHARE)) return "eased";
  // A narrow band is the shorter side stretched; otherwise the longer side is gathered.
  return shorter / longer < 1 - EASED_SHARE && shorter / longer >= 0.75 ? "stretched" : "gathered";
};

/**
 * How long each side of every seam of a garment is (C4, cm), with the seam's id (`draftSeamId`) and the difference `a − b`. Given
 * the garment as drafted (`drafted`: the same spec without hand edits), each seam also says what the draft meant (`intended`,
 * `kind`: a neckband stretched to 85 %, a sleeve cap eased in) and how far it is now from that (`off`), so only a seam an edit has
 * thrown out reads as wrong. Listed in the design's own order.
 */
export function seamLengths(design: GarmentDesign, drafted?: GarmentDesign): SeamLength[] {
  const lengthsOf = (garment: GarmentDesign) => {
    const lengthOf = ([key, name]: [string, string]) => {
      const piece = garment.pieces.find((candidate) => candidate.key === key);
      // A side sewn onto a mark (the chest pocket onto its place on the front) is named `mark:<name>`, as `cutGarment` keys it.
      const line = name.startsWith("mark:")
        ? piece?.marks?.find((mark) => `mark:${mark.name}` === name)
        : piece?.edges.find((candidate) => candidate.name === name);
      return line ? polylineLength(line.points) * 100 : NaN;
    };
    return new Map(garment.seams.map((seam) => [draftSeamId(seam), { a: lengthOf(seam.a), b: lengthOf(seam.b) }]));
  };
  const meant = drafted ? lengthsOf(drafted) : new Map<string, { a: number; b: number }>();
  return [...lengthsOf(design)].map(([id, { a, b }]) => {
    const draft = meant.get(id);
    const intended = draft ? draft.a - draft.b : null;
    const kind = draft ? fitOf(draft.a, draft.b) : fitOf(a, b);
    return { id, a, b, difference: a - b, intended, kind, off: intended === null ? 0 : a - b - intended };
  });
}
