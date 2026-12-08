import type { DraftedPattern, PatternPiece, PieceId } from "@/types/pattern";

/** A piece of the drafted pattern; every garment has the pieces its design asks for. */
export function patternPieceOf(pattern: DraftedPattern, id: PieceId): PatternPiece {
  const piece = pattern.pieces.find((candidate) => candidate.id === id);
  if (!piece) throw new Error(`The pattern has no ${id}`);
  return piece;
}
