import { draftPattern } from "@/lib/pattern/draftPattern";
import type { FreePieceId } from "@/types/freePiece";
import type { GarmentSpec } from "@/types/pattern";

const without = <T extends object>(record: T | undefined, id: FreePieceId): T | undefined => {
  if (!record || !(id in record)) return record;
  const rest = { ...record } as Record<string, unknown>;
  delete rest[id];
  return Object.keys(rest).length > 0 ? (rest as T) : undefined;
};

/**
 * The spec with a drawn piece deleted, and with it everything done to it by hand (points moved, curves edited, scale, lines inside
 * it), the seams and zippers sewing it (a belt's ring, a tie's top) and its place round the avatar. A new piece takes the lowest free number
 * again, so a seam left behind would sew that new piece where the old one was.
 */
export function withoutFreePiece(spec: GarmentSpec, id: FreePieceId): GarmentSpec {
  // Its linked mirrors (B7) stay as ordinary pieces, in the shape they had.
  const shown = spec.freePieces?.some(({ mirror }) => mirror?.of === id) ? draftPattern(spec).pieces : [];
  const freePieces = spec.freePieces?.filter((piece) => piece.id !== id).map((piece) => {
    if (piece.mirror?.of !== id) return piece;
    const rest = { ...piece }, drawn = shown.find((one) => one.id === piece.id);
    delete rest.mirror;
    return drawn ? { ...rest, start: drawn.start, outline: drawn.outline } : rest;
  });
  const lines = spec.internalLines?.filter((line) => line.piece !== id);
  const added = spec.seams?.added.filter((seam) => ![...seam.a, ...seam.b].some((side) => side.piece === id));
  const zippers = spec.zippers?.filter(({ a, b }) => a.piece !== id && b.piece !== id);
  const seams = spec.seams && added && (added.length || spec.seams.removed.length) ? { ...spec.seams, added } : undefined;
  return {
    ...spec,
    freePieces: freePieces?.length ? freePieces : undefined,
    pointMoves: without(spec.pointMoves, id),
    outlineEdits: without(spec.outlineEdits, id),
    pieceScales: without(spec.pieceScales, id),
    pieceParticles: without(spec.pieceParticles, id),
    internalLines: lines?.length ? lines : undefined,
    seams,
    zippers: zippers?.length ? zippers : undefined,
    arrangement: without(spec.arrangement, id),
  };
}
