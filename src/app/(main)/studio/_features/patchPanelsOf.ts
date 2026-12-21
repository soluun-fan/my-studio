import type { PatchPart } from "@/types/addedPart";
import type { ShownPiece } from "@/types/shaping";

const PANELS = { front: ["front", "skirtFront", "pantsFront"], back: ["back", "skirtBack", "pantsBack"] } as const;

/** The cloth on screen a patch on the front or back can lie on (as `patchPlaceOf` picks it): one piece, or trousers' two legs. */
export function patchPanelsOf(on: PatchPart["on"], pieces: ShownPiece[]): ShownPiece[] {
  for (const id of PANELS[on]) { const found = pieces.filter(({ pieceId }) => pieceId === id); if (found.length > 0) return found; }
  return [];
}
