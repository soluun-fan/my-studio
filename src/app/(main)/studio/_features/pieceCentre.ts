import type { PatternPiece, Point } from "@/types/pattern";

/** The piece's centre on the sheet (cm), before it is moved: what it turns and flips about. */
export function pieceCentre({ origin, bounds }: PatternPiece): Point {
  return { x: origin.x + (bounds.maxX - bounds.minX) / 2, y: origin.y + (bounds.maxY - bounds.minY) / 2 };
}
