import type { PieceEdge } from "@/types/garment";
import type { Point } from "@/types/pattern";

/** A piece's outline as one closed line (m), going round its edges in order: the seam line drawn on the flat piece. */
export function walkedOutline(edges: PieceEdge[]): Point[] {
  const walked = edges.flatMap((edge, k) => {
    const points = edge.isBackwards ? edge.points.slice().reverse() : edge.points;
    return k === 0 ? points : points.slice(1);
  });
  return [...walked, walked[0]];
}
