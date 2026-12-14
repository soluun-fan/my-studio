import type { PieceDraft } from "@/types/pattern";
import { flattenOutline } from "./flattenOutline";
import { polylineLength } from "./polylineLength";

/** Length (cm) of outline segments `from`…`to` of a half bodice: 1 is the shoulder, 3–4 the side seam (draftBodice). */
const seamLength = (bodice: PieceDraft, from: number, to: number) =>
  polylineLength(flattenOutline(bodice.outline[from - 1].to, bodice.outline.slice(from, to + 1)).points);

/**
 * How far apart (cm) the front and back seams that are sewn together are: the larger gap of the shoulder seams and the
 * side seams. Seams sewn together must be the same length or one side puckers.
 */
export function seamMismatch(front: PieceDraft, back: PieceDraft): number {
  const shoulder = Math.abs(seamLength(front, 1, 1) - seamLength(back, 1, 1));
  const side = Math.abs(seamLength(front, 3, 4) - seamLength(back, 3, 4));
  return Math.max(shoulder, side);
}
