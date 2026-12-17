import type { ClothPieceId } from "@/types/freePiece";
import type { GarmentSpec } from "@/types/pattern";
import { isFreePieceId } from "./isFreePieceId";

/** Only the entries of drawn pieces, or nothing when none is left. */
function drawnOnlyOf<T extends object>(byPiece: T | undefined): T | undefined {
  if (!byPiece) return undefined;
  // Keyed by piece id or, for arrangement, piece key: a drawn piece's key (`free-1`, `free-1-pair`) starts with its id.
  const kept = Object.entries(byPiece).filter(([id]) => isFreePieceId(id as ClothPieceId));
  return kept.length ? (Object.fromEntries(kept) as T) : undefined;
}

/**
 * Starts the garment from nothing (video step 2), or drafts its kind again: with `isDrawnOnly` the drafted pieces go, and with
 * them what was changed on them by hand (points, scale, particle distance, edges, allowances, lines inside, arrangement points) and every seam that
 * sews one of them or unpicks a drafted seam; the drawn pieces and their own seams stay. Turned off, the kind's draft comes back
 * as first drafted.
 */
export function withDrawnOnly(spec: GarmentSpec, isDrawnOnly: boolean): GarmentSpec {
  if (Boolean(spec.isDrawnOnly) === isDrawnOnly) return spec;
  if (!isDrawnOnly) return { ...spec, isDrawnOnly: undefined };
  const added = (spec.seams?.added ?? []).filter((seam) => [...seam.a, ...seam.b].every(({ piece }) => isFreePieceId(piece)));
  const lines = spec.internalLines?.filter(({ piece }) => isFreePieceId(piece));
  return {
    ...spec,
    isDrawnOnly: true,
    pointMoves: drawnOnlyOf(spec.pointMoves),
    pieceScales: drawnOnlyOf(spec.pieceScales),
    pieceParticles: drawnOnlyOf(spec.pieceParticles),
    outlineEdits: drawnOnlyOf(spec.outlineEdits),
    allowances: drawnOnlyOf(spec.allowances),
    arrangement: drawnOnlyOf(spec.arrangement),
    internalLines: lines?.length ? lines : undefined,
    seams: added.length ? { added, removed: [] } : undefined,
  };
}
