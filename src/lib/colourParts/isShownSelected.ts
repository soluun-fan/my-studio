import type { ClothPieceId } from "@/types/freePiece";
import type { PieceId } from "@/types/pattern";
import { ALSO_CUT_FROM } from "./alsoCutFrom";
import { SHOWN_CUT_FROM } from "./shownCutFrom";

/**
 * Whether a 3D part shows as selected: it is selected itself, or a pattern piece it is cut from is (the deel's body quarter selected
 * on the sheet lights its back, fronts and sleeves; its inner энгэр the inner front, D-97).
 */
export function isShownSelected(pieceId: ClothPieceId, selected: ClothPieceId[]): boolean {
  if (selected.includes(pieceId)) return true;
  const sources = [SHOWN_CUT_FROM[pieceId as PieceId], ALSO_CUT_FROM[pieceId as PieceId]];
  return sources.some((source) => source !== undefined && selected.includes(source));
}
