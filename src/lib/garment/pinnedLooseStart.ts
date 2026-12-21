import type { GarmentDesign } from "@/types/garment";
import type { PieceContacts } from "@/types/layers";
import type { CutGarment } from "./cutGarment";

/**
 * Puts each piece no seam joins but pinned to the avatar (D8: a belt, belt loops) back where it was laid (`arranged`, by loose
 * point) in the sewn garment's points (`positions`, by sewn point): sewing knows nothing of pins, so such a piece has slid down
 * while the rest was sewn. Its pins then hold it where it was put (`pieceTacks`). Changes nothing for other pieces; says if it did.
 */
export function pinnedLooseStart(design: GarmentDesign, cut: CutGarment, arranged: Float64Array, positions: Float64Array, contacts?: PieceContacts): boolean {
  const sewn = new Set(design.seams.flatMap((seam) => [seam.a[0], seam.b[0]]));
  let isMoved = false;
  design.pieces.forEach((piece, k) => {
    const tacks = contacts?.[piece.pieceId]?.tacks ?? [];
    if (sewn.has(piece.key) || !tacks.some((tack) => "avatar" in tack.to && (!tack.cut || tack.cut === piece.key))) return;
    cut.panels[k].particleOf.forEach((particle, local) => positions.set(arranged.subarray((cut.first[k] + local) * 3, (cut.first[k] + local) * 3 + 3), particle * 3));
    isMoved = true;
  });
  return isMoved;
}
