import { tunedFabric } from "@/lib/cloth/tunedFabric";
import type { GarmentDesign } from "@/types/garment";
import type { PieceFabrics } from "@/types/pieceFabric";
/** Resolve cloth on each cut copy; no assignments keeps the exact original design. */
export function assignPieceFabrics(design: GarmentDesign, assignments?: PieceFabrics): GarmentDesign {
  if (!assignments || !Object.keys(assignments).length) return design;
  return { ...design, pieces: design.pieces.map((piece) => {
    const selected = assignments[piece.pieceId];
    return selected ? { ...piece, fabric: tunedFabric(selected.fabric, selected.tuning) } : piece;
  }) };
}
