import type { ColourRegionRow } from "@/types/colourRegion";
import type { ClothPieceId } from "@/types/freePiece";

/** The colour row a selected piece (2D, or a 3D part) belongs to, if any. */
export function regionOfPiece(rows: readonly ColourRegionRow[], piece: ClothPieceId | null): ColourRegionRow | null {
  if (!piece) return null;
  return rows.find((row) => (row.shown as ClothPieceId[]).includes(piece)) ?? null;
}
