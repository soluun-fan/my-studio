import type { PieceDraft } from "@/types/pattern";
import { flattenOutline } from "./flattenOutline";
import { polylineLength } from "./polylineLength";

/** Length (cm) of a half bodice's segments tagged `edge` (draftBodice tags shoulder and side). */
function seamLength(bodice: PieceDraft, edge: string): number {
  let from = bodice.start, total = 0;
  for (const segment of bodice.outline) {
    if (segment.edge === edge) total += polylineLength(flattenOutline(from, [segment]).points);
    from = segment.to;
  }
  return total;
}

/**
 * How far apart (cm) the front and back seams that are sewn together are: the larger gap of the shoulder seams and the
 * side seams. Seams sewn together must be the same length or one side puckers.
 */
export function seamMismatch(front: PieceDraft, back: PieceDraft): number {
  return Math.max(...["shoulder", "side"].map((edge) => Math.abs(seamLength(front, edge) - seamLength(back, edge))));
}
