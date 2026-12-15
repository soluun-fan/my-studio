import type { PatternPiece } from "@/types/pattern";
import type { EdgeName } from "./pieceEdges";

/**
 * The edge names of a drafted piece, read off its outline's tags (segments on the fold have none). An armhole is sewn in two
 * parts, above and below its notch, so a sleeve's cap can match each. An edge split by added points (`continues`) is named once.
 */
export function taggedEdgeNames(piece: PatternPiece): EdgeName[] {
  return piece.outline.filter((segment) => !segment.onFold && !segment.continues).map((segment): EdgeName => {
    if (!segment.edge) throw new Error(`Untagged edge on ${piece.id}`);
    return segment.edge === "armhole" ? { name: "armhole", split: ["armholeTop", "armholeLow"] } : { name: segment.edge };
  });
}
