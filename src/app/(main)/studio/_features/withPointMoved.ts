import type { GarmentSpec, Point, PointMoves } from "@/types/pattern";
import type { ClothPieceId } from "@/types/freePiece";

/**
 * The spec with one outline point moved by hand to `offset` (cm from where the draft puts it); null or no offset puts it back.
 * Pieces with nothing moved are left out, and a spec with nothing moved has no `pointMoves` at all.
 */
export function withPointMoved(spec: GarmentSpec, piece: ClothPieceId, point: string, offset: Point | null): GarmentSpec {
  const own = { ...spec.pointMoves?.[piece] };
  if (offset && (offset.x !== 0 || offset.y !== 0)) own[point] = offset;
  else delete own[point];
  const pointMoves: PointMoves = { ...spec.pointMoves, [piece]: own };
  if (Object.keys(own).length === 0) delete pointMoves[piece];
  return { ...spec, pointMoves: Object.keys(pointMoves).length > 0 ? pointMoves : undefined };
}
