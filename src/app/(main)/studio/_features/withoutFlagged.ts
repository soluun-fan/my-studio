import type { PieceFlag, PieceFlags } from "@/types/pieceFlags";

/** The pattern without the pieces flagged `flag` (hidden ones for the views, locked ones for the edit handles); the same pattern when none are. */
export function withoutFlagged<T extends { pieces: { id: string }[] }>(pattern: T, flags: PieceFlags | undefined, flag: keyof PieceFlag): T {
  if (!flags || !pattern.pieces.some(({ id }) => flags[id as keyof PieceFlags]?.[flag])) return pattern;
  return { ...pattern, pieces: pattern.pieces.filter(({ id }) => !flags[id as keyof PieceFlags]?.[flag]) };
}
