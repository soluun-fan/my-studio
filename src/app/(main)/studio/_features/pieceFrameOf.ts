import type { PatternPiece, PieceLayout } from "@/types/pattern";
import { placementTransform } from "./placementTransform";

/** The SVG transform from a piece's own frame (its `start` / `outline` cm) to where it lies on the sheet. */
export function pieceFrameOf(piece: PatternPiece, layout: PieceLayout): string {
  return `${placementTransform(piece, layout[piece.id])} translate(${piece.origin.x - piece.bounds.minX} ${piece.origin.y - piece.bounds.minY})`;
}
