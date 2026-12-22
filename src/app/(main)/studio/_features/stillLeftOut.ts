import { undraftedDetailsOf } from "@/lib/pattern/undraftedDetailsOf";
import type { UndraftedDetail } from "@/types/ai";
import type { GarmentKind } from "@/types/pattern";
import type { PhotoReview } from "@/types/photo";

type ReadName = NonNullable<PhotoReview["leftOut"]>[number];

/** Parts a deel is drafted with (its edging strips and knot buttons, D-74/D-75), so a photo showing them leaves nothing out. */
const DEEL_MADE: readonly ReadName[] = ["binding", "knot_buttons"];

/**
 * What the photo showed that the garment as it is now still leaves out: the details named when it was read, less those the
 * current garment drafts (the garment may have been corrected on the card, and old links still name a deel's belt and buttons).
 */
export function stillLeftOut(kind: GarmentKind, details: readonly UndraftedDetail[], leftOut: PhotoReview["leftOut"] = []): { details: UndraftedDetail[]; leftOut: ReadName[] } {
  return { details: undraftedDetailsOf(kind, details), leftOut: kind === "deel" ? leftOut.filter((name) => !DEEL_MADE.includes(name)) : [...leftOut] };
}
