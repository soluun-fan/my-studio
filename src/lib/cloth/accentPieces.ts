import type { AccentPlace } from "@/types/fabric";
import type { PieceId } from "@/types/pattern";

/** The pieces that make up each part of a garment where a photo may show a second colour. A body panel has no piece of its own. */
const PIECES_AT: Record<AccentPlace, PieceId[]> = {
  neck: ["neckband", "topBand"],
  sleeves: ["sleeve"],
  waist: ["waistband", "sash"],
  body: [],
};

/**
 * Which of a garment's pieces take a photo's second colour (`PhotoLook.accent`), given the pieces it has (`pieces`, from its draft).
 * Empty when the colour sits where the garment has no piece of its own.
 */
export function accentPieces(at: AccentPlace, pieces: readonly PieceId[]): PieceId[] {
  return PIECES_AT[at].filter((piece) => pieces.includes(piece));
}
