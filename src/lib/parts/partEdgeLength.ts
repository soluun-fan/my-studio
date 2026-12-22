import { flattenOutline } from "@/lib/pattern/flattenOutline";
import { polylineLength } from "@/lib/pattern/polylineLength";
import type { PartEdge } from "@/types/addedPart";
import type { DraftedPattern, PatternPiece } from "@/types/pattern";
import { partEdgePieces } from "./partEdgePieces";

/** Length (cm) of the segments a test picks, on one half or copy of a piece. */
function lengthWhere(piece: PatternPiece, isPicked: (segment: PatternPiece["outline"][number]) => boolean): number {
  let from = piece.start, total = 0;
  for (const segment of piece.outline) {
    if (isPicked(segment)) total += polylineLength(flattenOutline(from, [segment]).points);
    from = segment.to;
  }
  return total;
}

/**
 * The true length (cm) of a garment's edge round one ring (one sleeve, one leg, or the whole body), as drafted and edited, how many rings
 * it makes, and how far it turns where a part lies out over the shoulders from it (`NECK_TURN`). `front`: the share of it the front piece
 * has, where it turns (a sailor collar narrows over it). Undefined without one.
 */
export function partEdgeLength(pattern: Pick<DraftedPattern, "pieces">, on: PartEdge): { length: number; rings: number; turn?: number; front?: number } | undefined {
  const { pieces, edge, rings, turn } = partEdgePieces(pattern, on);
  const lengthOf = (piece: PatternPiece) => {
    // A cuff's free edge is the fold down its middle: as long as the strip.
    if (piece.id === "cuff") return piece.dimensions.find(({ kind }) => kind === "bandLength")?.value ?? 0;
    return lengthWhere(piece, (segment) => (edge ? segment.edge === edge : Boolean(segment.isHem)));
  };
  const once = pieces.reduce((sum, piece) => sum + lengthOf(piece), 0);
  // Halves on the fold and pairs count twice, shared between the rings.
  const length = (once * 2) / rings;
  const front = turn ? pieces.filter(({ id }) => id === "front").reduce((sum, piece) => sum + lengthOf(piece), 0) / once : 0;
  return length > 1 ? { length, rings, ...(turn && { turn, front }) } : undefined;
}
