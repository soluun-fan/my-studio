import type { MeshFold } from "@/types/construction";
import type { GarmentDesign, GarmentPiece } from "@/types/garment";
import type { CutGarment } from "./cutGarment";
import { taperedFoldAngle } from "@/lib/drape/taperedFoldAngle";

/**
 * The creases of sewn seams that carry a fold (`GarmentSeam.fold`): one per step along the stitch line, between welded particles, so
 * the cloth across the seam rests at the seam's angle (faded to flat towards one end when tapered) and bends `strength` times as
 * stiffly as its fabric there.
 */
export function seamFolds({ pieces, seams }: GarmentDesign, cut: CutGarment, isUsed: (piece: GarmentPiece) => boolean): MeshFold[] {
  const folds: MeshFold[] = [];
  for (const seam of seams) {
    if (!seam.fold) continue;
    const k = pieces.findIndex((piece) => piece.key === seam.a[0]);
    const other = pieces.find((piece) => piece.key === seam.b[0]);
    if (k < 0 || !other || !isUsed(pieces[k]) || !isUsed(other)) continue;
    const line = cut.edges[k][seam.a[1]].map((local) => cut.panels[k].particleOf[local]);
    for (let i = 1; i < line.length; i++) {
      const angle = taperedFoldAngle(seam.fold.angle, (i - 0.5) / (line.length - 1), seam.fold.taper);
      if (line[i - 1] !== line[i]) folds.push({ a: line[i - 1], b: line[i], angle, strength: seam.fold.strength });
    }
  }
  return folds;
}
