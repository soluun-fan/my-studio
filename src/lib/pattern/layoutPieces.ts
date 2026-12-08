import { CANVAS_GAP_CM } from "@/lib/constants";
import type { PatternPiece } from "@/types/pattern";

const MAX_ROW_WIDTH_CM = 230;

/** Places finished pieces left to right on the canvas, wrapping to a new row; sets each `origin` and returns the canvas size (cm). */
export function layoutPieces(pieces: PatternPiece[]): { width: number; height: number } {
  let x = CANVAS_GAP_CM;
  let y = CANVAS_GAP_CM;
  let rowHeight = 0;
  let width = 0;

  for (const piece of pieces) {
    const pieceWidth = piece.bounds.maxX - piece.bounds.minX;
    const pieceHeight = piece.bounds.maxY - piece.bounds.minY;
    if (x > CANVAS_GAP_CM && x + pieceWidth > MAX_ROW_WIDTH_CM) {
      x = CANVAS_GAP_CM;
      y += rowHeight + CANVAS_GAP_CM;
      rowHeight = 0;
    }
    piece.origin = { x, y };
    x += pieceWidth + CANVAS_GAP_CM;
    rowHeight = Math.max(rowHeight, pieceHeight);
    width = Math.max(width, x);
  }
  return { width, height: y + rowHeight + CANVAS_GAP_CM };
}
