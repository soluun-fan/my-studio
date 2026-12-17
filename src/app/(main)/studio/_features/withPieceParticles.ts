import type { ClothPieceId } from "@/types/freePiece";
import type { GarmentSpec } from "@/types/pattern";

/** The spec with one piece's particle distance (mm, D1) set by hand; `null` puts it back to the garment's own. */
export function withPieceParticles(spec: GarmentSpec, piece: ClothPieceId, mm: number | null): GarmentSpec {
  const pieceParticles = { ...spec.pieceParticles };
  if (mm === null) delete pieceParticles[piece];
  else pieceParticles[piece] = mm;
  return { ...spec, pieceParticles: Object.keys(pieceParticles).length > 0 ? pieceParticles : undefined };
}
