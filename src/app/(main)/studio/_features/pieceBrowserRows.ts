import type { DraftedPattern, PatternPiece, PieceId } from "@/types/pattern";
import { pieceDetails } from "./pieceDetails";

export type PieceBrowserRow = {
  id: PieceId;
  cut: PatternPiece["cut"];
  /** Theme colour token for the row's swatch, taking turns through --piece-1 … --piece-5. */
  swatch: string;
  /** Pieces to cut: a pair is cut twice, a fold piece opens to one whole piece. */
  count: number;
  widthCm: number;
  heightCm: number;
};

const PIECE_COLOURS = 5;

/** One row per piece of the drafted pattern, in the order the canvas lays them out. Sizes match the detail card. */
export function pieceBrowserRows(pattern: DraftedPattern): PieceBrowserRow[] {
  return pattern.pieces.flatMap((piece, index) => {
    const details = pieceDetails(pattern, piece.id);
    if (!details) return [];
    return [
      {
        id: piece.id,
        cut: piece.cut,
        swatch: `var(--piece-${(index % PIECE_COLOURS) + 1})`,
        count: piece.cut === "pair" ? 2 : 1,
        widthCm: details.widthCm,
        heightCm: details.heightCm,
      },
    ];
  });
}
