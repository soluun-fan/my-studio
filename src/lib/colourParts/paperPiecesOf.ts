import type { ClothPieceId } from "@/types/freePiece";
import type { PieceId } from "@/types/pattern";
import { ALSO_CUT_FROM } from "./alsoCutFrom";
import { cutPieceOf } from "./cutPieceOf";

/**
 * The pattern pieces to show selected on the 2D sheet for the pieces selected anywhere: a piece the pattern has is itself; a 3D part
 * the pattern has no piece of shows the pieces it is cut from (a deel's back or sleeve: its body quarter; its inner front: the
 * quarter and the inner энгэр, D-97).
 */
export function paperPiecesOf(selected: ClothPieceId[], drafted: ReadonlySet<ClothPieceId>): Set<ClothPieceId> {
  return new Set(selected.flatMap((piece) => {
    if (drafted.has(piece)) return [piece];
    const also = ALSO_CUT_FROM[piece as PieceId];
    return [cutPieceOf(piece, drafted), ...(also && drafted.has(also) ? [also] : [])];
  }));
}
