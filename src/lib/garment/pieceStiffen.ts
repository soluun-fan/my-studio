import type { DrapeMesh } from "@/types/drape";
import type { GarmentDesign } from "@/types/garment";
import type { PieceContacts } from "@/types/layers";
import type { CutGarment } from "./cutGarment";

/** The most a piece may be strengthened (bending × this), as the drape request allows. */
const MOST = 20;

/**
 * Bending stiffness factor per sewn particle (D2, CLO's Strengthen): a piece strengthened by the user (`PieceContact.strengthen`)
 * or by its design (`GarmentPiece.strengthen`) bends that many times harder, the larger of the two; a seam point shared with a plain
 * piece takes the larger too, as `clothOf` does. Absent when no piece is strengthened, so every other drape stays as it was.
 */
export function pieceStiffen(design: GarmentDesign, cut: CutGarment, contacts?: PieceContacts): DrapeMesh["stiffen"] {
  const factors = design.pieces.map((piece) => Math.min(MOST, Math.max(1, contacts?.[piece.pieceId]?.strengthen ?? 1, piece.strengthen ?? 1)));
  if (factors.every((factor) => factor === 1)) return undefined;
  const stiffen = new Float64Array(cut.sewnCount).fill(1);
  factors.forEach((factor, k) => {
    for (const particle of cut.panels[k].particleOf) stiffen[particle] = Math.max(stiffen[particle], factor);
  });
  return stiffen;
}
