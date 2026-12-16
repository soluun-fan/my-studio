import type { GarmentAllowances } from "@/types/allowance";
import type { DraftedPattern } from "@/types/pattern";
import { finishPiece } from "./finishPiece";
import { pieceAllowancesOf } from "./pieceAllowancesOf";

/**
 * The pattern with the allowances set by hand (plan B6): each piece that has some is cut again from its seam line (as drafted
 * and edited) where it lay; the others are left exactly as they were. The seam lines, and so the 3D garment, do not change.
 */
export function withEdgeAllowances(pattern: DraftedPattern, allowances: GarmentAllowances | undefined): DraftedPattern {
  if (!allowances || !pattern.pieces.some((piece) => allowances[piece.id])) return pattern;
  const pieces = pattern.pieces.map((piece) => {
    const byKey = allowances[piece.id];
    return byKey ? { ...finishPiece(piece, piece.allowance, pieceAllowancesOf(piece, byKey)), origin: piece.origin } : piece;
  });
  return { ...pattern, pieces };
}
