import { foldStrengthFactor } from "@/lib/drape/foldStrengthFactor";
import type { MeshFold } from "@/types/construction";
import type { GarmentDesign, GarmentPiece } from "@/types/garment";
import type { CutGarment } from "./cutGarment";

/**
 * Hinges along sewn seams that carry a fold, in welded particle indices. Seams are welded point to point, so each pair of
 * neighbouring points on the seam is the hinge between the two pieces' triangles. Angle 180° lies flat; strength 0 leaves
 * the seam as it was. Loose pieces have no seams yet, so nothing is folded.
 */
export function seamFolds(design: GarmentDesign, cut: CutGarment, isSewn: boolean, isUsed: (piece: GarmentPiece) => boolean): MeshFold[] {
  if (!isSewn) return [];
  const folds: MeshFold[] = [];
  for (const seam of design.seams) {
    if (!seam.fold || seam.fold.strength <= 0) continue;
    const k = design.pieces.findIndex((piece) => piece.key === seam.a[0]);
    const other = design.pieces.find((piece) => piece.key === seam.b[0]);
    if (k < 0 || !other || !isUsed(design.pieces[k]) || !isUsed(other)) continue;
    const angle = ((seam.fold.angleDeg - 180) * Math.PI) / 180;
    const strength = foldStrengthFactor(seam.fold.strength);
    const indices = cut.edges[k][seam.a[1]] ?? [];
    for (let i = 1; i < indices.length; i++) {
      const a = cut.panels[k].particleOf[indices[i - 1]], b = cut.panels[k].particleOf[indices[i]];
      if (a !== b) folds.push({ a, b, angle, strength });
    }
  }
  return folds;
}
