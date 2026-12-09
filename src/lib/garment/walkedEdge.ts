import type { PieceEdge } from "@/types/garment";
import type { Point } from "@/types/pattern";

/**
 * A piece's edge from its points in the direction they are sewn. `isWalkedBack`: going round the piece's outline meets it
 * from its far end, so the outline walks it backwards.
 */
export function walkedEdge(name: string, points: Point[], isWalkedBack = false): PieceEdge {
  return isWalkedBack ? { name, points, isBackwards: true } : { name, points };
}
