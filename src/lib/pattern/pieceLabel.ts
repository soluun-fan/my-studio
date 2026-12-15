import type { ClothPieceId } from "@/types/freePiece";
import type { PieceId } from "@/types/pattern";
import { isFreePieceId } from "./isFreePieceId";

/** What a piece is called on screen: a drafted piece by its translated name, a piece drawn by hand by the name it was given. */
export function pieceLabel(piece: { id: ClothPieceId; name?: string }, names: Record<PieceId, string>): string {
  return isFreePieceId(piece.id) ? piece.name ?? piece.id : names[piece.id];
}
