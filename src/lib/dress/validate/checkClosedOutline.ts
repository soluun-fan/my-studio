import type { BlockPiece, ValidationResult } from "@/types/dress";
import { isOutlineClosed } from "./isOutlineClosed";

/** SPEC §8 "Closed outlines" for a block piece. */
export function checkClosedOutline(piece: BlockPiece): ValidationResult {
  return {
    check: "closed_outline",
    severity: "error",
    pieceId: piece.id,
    passed: isOutlineClosed(piece.start, piece.outline),
  };
}
