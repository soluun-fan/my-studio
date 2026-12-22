import type { ClothPieceId } from "@/types/freePiece";
import type { PieceId } from "@/types/pattern";
import { SHOWN_CUT_FROM } from "./shownCutFrom";

/** The pattern piece a selected piece is cut from: itself when the pattern has it, else the piece its 3D part is drawn from (a deel's back: its body). */
export function cutPieceOf(piece: ClothPieceId, drafted: ReadonlySet<ClothPieceId>): ClothPieceId {
  if (drafted.has(piece)) return piece;
  return SHOWN_CUT_FROM[piece as PieceId] ?? piece;
}
