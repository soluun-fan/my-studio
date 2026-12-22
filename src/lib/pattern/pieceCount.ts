import type { PatternPiece } from "@/types/pattern";

/**
 * How many whole pieces are cut from the drawn one, as its label prints it: `copies` when set, two for a pair, otherwise one
 * (a piece on the fold is one piece, opened out). Interfacing (`interfacing`) is not counted: it is another material.
 */
export function pieceCount(piece: Pick<PatternPiece, "cut" | "copies">): number {
  return piece.copies ?? (piece.cut === "pair" ? 2 : 1);
}
