import { polylineLength } from "@/lib/pattern/polylineLength";
import type { DraftedPattern } from "@/types/pattern";
import type { Seam, SeamSide } from "@/types/sewing";
import { spanPoints } from "./spanPoints";

/** Both sides' lengths (cm) of each seam sewn by hand, read on the 2D pattern; a side on a piece no longer there counts 0. */
export function userSeamLengths(seams: readonly Seam[], pattern: DraftedPattern): { id: string; a: number; b: number }[] {
  const lengthOf = (sides: SeamSide[]) => sides.reduce((sum, side) => {
    const piece = pattern.pieces.find(({ id }) => id === side.piece);
    return piece ? sum + polylineLength(spanPoints(piece.start, piece.outline, side)) : sum;
  }, 0);
  return seams.map((seam) => ({ id: seam.id, a: lengthOf(seam.a), b: lengthOf(seam.b) }));
}
