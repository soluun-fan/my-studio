import type { ClothPieceId, FreePiece } from "@/types/freePiece";

/** The drawn pieces in a linked pair (B7: a mirror and its source), outlined blue on the sheet as CLO does. */
export function linkedPieceIds(freePieces: readonly FreePiece[] = []): Set<ClothPieceId> {
  return new Set(freePieces.flatMap(({ id, mirror }) => (mirror ? [id, mirror.of] : [])));
}
