import type { PatchPart } from "@/types/addedPart";
import type { ShownPiece } from "@/types/shaping";

const PANELS = { front: ["front", "skirtFront", "pantsFront"], back: ["back", "skirtBack", "pantsBack"] } as const;

/** The piece of the garment on screen that a patch on its front or back is sewn to. */
export function patchPieceOf(on: PatchPart["on"], pieces: ShownPiece[]): ShownPiece | null {
  for (const id of PANELS[on]) { const piece = pieces.find(({ pieceId }) => pieceId === id); if (piece) return piece; }
  return null;
}
