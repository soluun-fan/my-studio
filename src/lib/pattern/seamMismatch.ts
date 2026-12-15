import type { PieceDraft } from "@/types/pattern";
import { edgeLength } from "./edgeLength";

/**
 * How far apart (cm) the front and back seams that are sewn together are: the larger gap of the shoulder seams and the
 * side seams. Seams sewn together must be the same length or one side puckers.
 */
export function seamMismatch(front: PieceDraft, back: PieceDraft): number {
  return Math.max(...["shoulder", "side"].map((edge) => Math.abs(edgeLength(front, edge) - edgeLength(back, edge))));
}
