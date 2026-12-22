import type { PartLook } from "@/types/addedPart";
import type { ClothPieceId } from "@/types/freePiece";
import type { PieceId } from "@/types/pattern";
import { isAddedPartId } from "./isAddedPartId";
import { isFreePieceId } from "./isFreePieceId";

/**
 * What a piece is called on screen: a drafted piece by its translated name, a piece drawn by hand or a generated part by the name it
 * was given; a part given none by what it looks like (`PatternPiece.look`).
 */
export function pieceLabel(piece: { id: ClothPieceId; name?: string; look?: PartLook }, names: Record<PieceId, string> & Partial<Record<PartLook, string>>): string {
  const { id, name, look } = piece;
  if (isFreePieceId(id) || isAddedPartId(id)) return name || (look && names[look]) || id;
  return names[id];
}
