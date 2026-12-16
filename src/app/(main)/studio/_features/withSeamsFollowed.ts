import { draftPattern } from "@/lib/pattern/draftPattern";
import { seamsFollowed } from "@/lib/sewing/seamsFollowed";
import type { GarmentSpec } from "@/types/pattern";

/** A spec after an outline edit, with its hand-sewn seams moved onto the re-cut outlines (C1); as it is when none are sewn. */
export function withSeamsFollowed(before: GarmentSpec, after: GarmentSpec): GarmentSpec {
  if (after === before || !after.seams?.added.length) return after;
  return { ...after, seams: seamsFollowed(after.seams, draftPattern(before), draftPattern(after)) };
}
