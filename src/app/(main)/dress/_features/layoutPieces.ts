import type { DressPiece } from "@/types/dressPattern";
import type { Point } from "@/types/pattern";

/** Space between pieces and around the sheet, and the test-square strip, in mm. */
const GAP_MM = 40;
const TEST_SQUARE_MM = 100;

export type PlacedPiece = { piece: DressPiece; offset: Point };

/**
 * Lays the pieces out at 1:1 for viewing: bodices side by side on the first row, skirts on the second,
 * with a 10 cm test square under them. Positions only; the geometry is untouched.
 */
export function layoutPieces(pieces: DressPiece[]): {
  placed: PlacedPiece[];
  width: number;
  height: number;
  testSquare: { at: Point; size: number };
} {
  const rows = [pieces.filter((p) => p.id.startsWith("bodice") || p.id === "sleeve"), pieces.filter((p) => p.id.startsWith("skirt")), pieces.filter((p) => p.id === "waistband")].filter((row) => row.length);
  const placed: PlacedPiece[] = [];
  let top = GAP_MM;
  let width = 0;

  for (const row of rows) {
    let left = GAP_MM;
    let rowHeight = 0;
    for (const piece of row) {
      const xs = piece.cutLine.map((point) => point.x);
      const ys = piece.cutLine.map((point) => point.y);
      const minX = Math.min(...xs);
      const minY = Math.min(...ys);
      placed.push({ piece, offset: { x: left - minX, y: top - minY } });
      left += Math.max(...xs) - minX + GAP_MM;
      rowHeight = Math.max(rowHeight, Math.max(...ys) - minY);
    }
    width = Math.max(width, left);
    top += rowHeight + GAP_MM;
  }

  return {
    placed,
    width: Math.max(width, TEST_SQUARE_MM + 2 * GAP_MM),
    height: top + TEST_SQUARE_MM + GAP_MM,
    testSquare: { at: { x: GAP_MM, y: top }, size: TEST_SQUARE_MM },
  };
}
