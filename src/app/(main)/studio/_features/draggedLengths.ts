import { hemOnLadder } from "@/lib/photo/hemOnLadder";
import type { GarmentSpec } from "@/types/pattern";
import type { PhotoGuides } from "@/types/photo";
import { measuredSpec } from "./measuredSpec";

/**
 * The spec with the length the user dragged on the photo (review card 3): a hem line at `hemY` (share of the photo's height)
 * placed on the photo's ladder, or a sleeve end at `sleeveAt` on the arm, both turned into cm on the studio's figure the same
 * way a photo link's measured lengths are. The spec as it was when the hem is off the ladder.
 */
export function draggedLengths(spec: GarmentSpec, guides: PhotoGuides, drag: { hemY: number } | { sleeveAt: number }): GarmentSpec {
  if ("sleeveAt" in drag) return measuredSpec(spec, null, drag.sleeveAt);
  const hem = hemOnLadder(guides.ladder, drag.hemY);
  return hem ? measuredSpec(spec, hem, null) : spec;
}
