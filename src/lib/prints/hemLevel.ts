import type { PatternPiece } from "@/types/pattern";

/** Within this (cm) of the piece's lowest point, a level edge is its hem when the draft marks none (the deel's). */
const NEAR_LOW_CM = 2;

/**
 * Where a piece's hem lies (frame cm): its lowest level on the seam line and the width across it, from the edges the draft marks
 * as hem, or else the level edges along the piece's foot. Null for a piece with no hem (a band, a collar).
 */
export function hemLevel(piece: PatternPiece): { y: number; minX: number; maxX: number } | null {
  const points = [piece.start, ...piece.outline.map(({ to }) => to)];
  const lowest = Math.max(...points.map(({ y }) => y));
  const marked = piece.outline.flatMap((segment, index) => (segment.isHem ? [points[index], segment.to] : []));
  const level = marked.length > 0 ? marked : piece.outline.flatMap((segment, index) => {
    const from = points[index], to = segment.to;
    const isLevel = Math.abs(to.y - from.y) < Math.abs(to.x - from.x) && from.y > lowest - NEAR_LOW_CM && to.y > lowest - NEAR_LOW_CM;
    return isLevel ? [from, to] : [];
  });
  if (level.length === 0 || /band|collar|cuff|placket|pocket/i.test(piece.id)) return null;
  const xs = level.map(({ x }) => x);
  return { y: Math.max(...level.map(({ y }) => y)), minX: Math.min(...xs), maxX: Math.max(...xs) };
}
