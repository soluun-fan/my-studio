import { segmentLength } from "@/lib/dress/geometry/segmentLength";
import type { DressPiece } from "@/types/dressPattern";

/** Length of a sewn edge: every segment of the piece with this edgeId (dart legs excluded), in mm. */
export function edgeLength(piece: DressPiece, edgeId: string): number {
  let from = piece.start;
  let total = 0;
  for (const segment of piece.outline) {
    if (segment.edgeId === edgeId) total += segmentLength(from, segment);
    from = segment.to;
  }
  return total;
}
