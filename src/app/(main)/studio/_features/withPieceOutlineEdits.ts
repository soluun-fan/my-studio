import type { GarmentSpec } from "@/types/pattern";
import type { ClothPieceId } from "@/types/freePiece";
import type { OutlineEdits, PieceOutlineEdits } from "@/types/outlineEdits";

const isEmpty = (record: Record<string, unknown> | undefined) => !record || Object.keys(record).length === 0;

/** The spec with one piece's outline edits replaced; empty parts are left out, and a spec with none has no `outlineEdits`. */
export function withPieceOutlineEdits(spec: GarmentSpec, piece: ClothPieceId, edits: PieceOutlineEdits | undefined): GarmentSpec {
  const own: PieceOutlineEdits = {};
  if (!isEmpty(edits?.added)) own.added = edits!.added;
  if (!isEmpty(edits?.shapes)) own.shapes = edits!.shapes;
  const outlineEdits: OutlineEdits = { ...spec.outlineEdits, [piece]: own };
  if (isEmpty(own)) delete outlineEdits[piece];
  return { ...spec, outlineEdits: isEmpty(outlineEdits) ? undefined : outlineEdits };
}
