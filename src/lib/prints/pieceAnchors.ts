import type { PatternPiece, Point } from "@/types/pattern";

/** Where a piece's print is set from (frame cm): its upright and its level fold, and the top of its side seam (the underarm). */
export type PieceAnchors = { foldX?: number; foldY?: number; side?: Point };

const NEAR = 0.01;

/**
 * The places on a piece that a matched print is set by (D-72): a fold (the print's mirror line goes on it, so the piece unfolds
 * symmetric), and the point a side seam starts from, the underarm of a bodice or the waist of a skirt, so stripes meet there on
 * both sides of the seam. A sleeve (a pair without a side seam) starts at its underarm corner.
 */
export function pieceAnchors(piece: PatternPiece): PieceAnchors {
  const points = [piece.start, ...piece.outline.map(({ to }) => to)];
  const anchors: PieceAnchors = {};
  piece.outline.forEach((segment, index) => {
    const from = points[index];
    if (segment.onFold && Math.abs(segment.to.x - from.x) < NEAR) anchors.foldX ??= from.x;
    if (segment.onFold && Math.abs(segment.to.y - from.y) < NEAR) anchors.foldY ??= from.y;
    if (segment.edge === "side" && !anchors.side) anchors.side = from;
  });
  if (!anchors.side && piece.cut === "pair" && /sleeve/i.test(piece.id)) anchors.side = piece.start;
  return anchors;
}
