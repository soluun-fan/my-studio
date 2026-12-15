import type { ClothPieceId, FreePieceId } from "@/types/freePiece";

/** Whether a piece of cloth was drawn by hand (`free-<n>`) rather than drafted, so lookups by `PieceId` can skip it. */
export function isFreePieceId(id: ClothPieceId): id is FreePieceId {
  return id.startsWith("free-");
}
