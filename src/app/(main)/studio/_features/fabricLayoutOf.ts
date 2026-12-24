import { layMarker } from "@/lib/marker/layMarker";
import { FABRIC_WIDTH_CM } from "@/lib/constants";
import { withoutRibBands } from "@/lib/pattern/withoutRibBands";
import type { Marker } from "@/types/marker";
import type { PatternPiece } from "@/types/pattern";

/** Cloth shrinks when it is washed first: the same 10 % `estimateYardage` adds. */
const SHRINK_LENGTH = 0.1;
/** The panel and the pattern view show the same layout: laid once per drafted pattern. */
const laid = new WeakMap<PatternPiece[], Record<string, Marker>>();

/** The pieces laid on the shop's 150 cm fabric, shrinkage along the grain added: the picture and the fabric to buy both read it. */
export function fabricLayoutOf(pieces: PatternPiece[], hasNap: boolean): Marker {
  const known = laid.get(pieces) ?? {}, key = hasNap ? "nap" : "plain";
  known[key] ??= layMarker(withoutRibBands(pieces), { widthCm: FABRIC_WIDTH_CM, shrinkLength: SHRINK_LENGTH, shrinkWidth: 0, hasNap });
  laid.set(pieces, known);
  return known[key];
}
