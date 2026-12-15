import type { PieceDraft } from "@/types/pattern";
import { flattenOutline } from "./flattenOutline";
import { polylineLength } from "./polylineLength";

/** Length (cm) along a piece's outline of the segments tagged `edge` (shoulder, side, armhole…). */
export function edgeLength(piece: PieceDraft, edge: string): number {
  let from = piece.start, total = 0;
  for (const segment of piece.outline) {
    if (segment.edge === edge) total += polylineLength(flattenOutline(from, [segment]).points);
    from = segment.to;
  }
  return total;
}
