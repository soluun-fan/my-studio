import type { Dimension, DraftedPattern, PatternPiece, PieceId, Point } from "@/types/pattern";

export type PieceDetails = {
  piece: PatternPiece;
  /** Cut size of one opened piece (cm): a fold piece is shown at its full, unfolded width. */
  widthCm: number;
  heightCm: number;
  /** Fabric covered by every copy of this piece (m²): fold pieces open to two halves, pairs are cut twice. */
  fabricM2: number;
  dimensions: Dimension[];
  /** Seams this piece is sewn to, for checking the fit (cm). */
  seams: { kind: "armholeAndCap"; armhole: number; cap: number } | { kind: "neckline"; length: number } | { kind: "none" };
};

const shoelaceArea = (points: Point[]) =>
  Math.abs(points.reduce((sum, point, index) => {
    const next = points[(index + 1) % points.length];
    return sum + point.x * next.y - next.x * point.y;
  }, 0)) / 2;

/** Everything the detail panel shows for one piece, read from the drafted pattern (no new drafting maths). */
export function pieceDetails(pattern: DraftedPattern, pieceId: PieceId | null): PieceDetails | null {
  const piece = pattern.pieces.find((candidate) => candidate.id === pieceId);
  if (!piece) return null;
  const halfWidth = piece.bounds.maxX - piece.bounds.minX;
  const copies = piece.cut === "single" ? 1 : 2;
  const seams: PieceDetails["seams"] =
    piece.id === "neckband"
      ? { kind: "neckline", length: pattern.necklineLength }
      : pattern.sleeveCapLength > 0
        ? { kind: "armholeAndCap", armhole: pattern.armholeLength, cap: pattern.sleeveCapLength }
        : { kind: "none" };

  return {
    piece,
    widthCm: piece.cut === "fold" ? halfWidth * 2 : halfWidth,
    heightCm: piece.bounds.maxY - piece.bounds.minY,
    fabricM2: (shoelaceArea(piece.cutPoints) * copies) / 10_000,
    dimensions: piece.dimensions,
    seams,
  };
}
