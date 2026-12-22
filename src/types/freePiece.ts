import type { AddedPartId } from "./addedPart";
import type { OutlineSegment, PieceId, Point } from "./pattern";

/** A piece drawn by hand in the 2D window (CLO's free pieces), not drafted; cut, sewn and simulated like drafted ones. */
export type FreePiece = {
  /** free-1, free-2 … never reused within a design. */
  id: `free-${number}`;
  /** cm, the piece's own frame (y down, as drafted pieces). */
  start: Point;
  /** Closed, the same segments as drafted pieces (line / cubic), so finishPiece works. */
  outline: OutlineSegment[];
  /** pair = cut twice, mirrored. */
  cut: "single" | "pair";
  /** Degrees from the sheet's vertical; 0 = straight grain. */
  grainAngle: number;
  /** cm */
  allowance: number;
  /** The name the user gave it ("Piece 1" when drawn); shown on the 2D sheet and in the Object Browser. */
  name?: string;
  /**
   * CLO's Symmetric Pattern (with sewing), B7: this piece is the linked mirror of `of`, its start at `at`. Its outline, grain, cut
   * and allowance always come from `of` as edited (`linkedFreePieces`, `draftPattern`); its own stored ones are ignored.
   */
  mirror?: { of: `free-${number}`; at: Point };
  /**
   * Dressed over the garment once the rest is sewn (CLO dresses a belt or a top over a tee so): left out of every sewing stage
   * and sewn in a last one of its own, so it closes round the finished garment instead of through it while that is sewn.
   */
  dressedLast?: boolean;
  /** Added ready-made from the Trims tab (D-64): which belt, or a tie. Absent = drawn by hand. */
  trim?: import("./pieceTrim").PieceTrim;
};

export type FreePieceId = FreePiece["id"];

/** Any piece that becomes cloth: drafted (`PieceId`, a closed list), drawn by hand (`FreePieceId`) or a generated part (`AddedPartId`). */
export type ClothPieceId = PieceId | FreePieceId | AddedPartId;
