import type { GarmentSpec } from "@/types/pattern";
import type { ClothPieceId } from "@/types/freePiece";

/** The spec with one piece scaled by hand (`null` or 1 puts it back to its drafted size). */
export function withPieceScale(spec: GarmentSpec, piece: ClothPieceId, scale: number | null): GarmentSpec {
  const pieceScales = { ...spec.pieceScales };
  if (scale === null || scale === 1) delete pieceScales[piece];
  else pieceScales[piece] = scale;
  return { ...spec, pieceScales: Object.keys(pieceScales).length > 0 ? pieceScales : undefined };
}
