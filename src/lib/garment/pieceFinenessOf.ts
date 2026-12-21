import { DRAPE_FINE_DISTANCE } from "@/lib/constants";
import type { ClothPieceId } from "@/types/freePiece";
import type { GarmentSpec } from "@/types/pattern";
import { DRAPE_PIECE_FINENESS } from "./drapePieceFineness";

/**
 * How fine each piece is cut, as a share of the particle distance (`cutGarment`): the engine's own (`DRAPE_PIECE_FINENESS`), with the
 * user's particle distance per piece (D1, `GarmentSpec.pieceParticles`, mm in the finished drape) over it. The coarse cut and the live
 * cloth keep the same share. With none set it is `DRAPE_PIECE_FINENESS` itself, so every garment is cut as before.
 */
export function pieceFinenessOf(spec: GarmentSpec): Partial<Record<ClothPieceId, number>> {
  const own = Object.entries(spec.pieceParticles ?? {}).filter((entry): entry is [string, number] => entry[1] !== undefined);
  if (!own.length) return DRAPE_PIECE_FINENESS;
  return { ...DRAPE_PIECE_FINENESS, ...Object.fromEntries(own.map(([id, mm]) => [id, mm / 1000 / DRAPE_FINE_DISTANCE])) };
}
