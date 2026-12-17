import type { MeshFold } from "@/types/construction";
import type { GarmentDesign, GarmentPiece } from "@/types/garment";
import type { CutGarment } from "./cutGarment";
import { taperedFoldAngle } from "@/lib/drape/taperedFoldAngle";
import { constructionLines } from "./constructionLines";
import { seamFolds } from "./seamFolds";

/** Internal constraints in loose or welded particle indices; dart intake is never welded or discarded. Sewn seams add their folds. */
export function constructionOf(design: GarmentDesign, cut: CutGarment, isSewn: boolean, isUsed: (piece: GarmentPiece) => boolean) {
  const a: number[] = [], b: number[] = [], folds: MeshFold[] = [];
  design.pieces.forEach((piece, k) => {
    if (!isUsed(piece)) return;
    const particle = (local: number) => isSewn ? cut.panels[k].particleOf[local] : cut.first[k] + local;
    for (const dart of piece.darts ?? []) {
      const left = cut.edges[k][`dart:${dart.name}:a`], right = cut.edges[k][`dart:${dart.name}:b`];
      left.forEach((local, index) => {
        const from = particle(local), to = particle(right[index]);
        if (from === to) return;
        a.push(from);
        b.push(to);
      });
    }
    for (const line of constructionLines(piece, cut.spacing)) {
      if (line.angle === undefined || (line.rigidity === undefined && line.strength === undefined)) continue;
      const indices = cut.edges[k][line.name];
      for (let i = 1; i < indices.length; i++) {
        const a = particle(indices[i - 1]), b = particle(indices[i]);
        const angle = taperedFoldAngle(line.angle, (i - 0.5) / (indices.length - 1), line.taper);
        if (a !== b) folds.push({ a, b, angle, ...(line.rigidity === undefined ? { strength: line.strength } : { rigidity: line.rigidity }) });
      }
    }
  });
  if (isSewn) folds.push(...seamFolds(design, cut, isUsed));
  return { stitches: { a: Uint32Array.from(a), b: Uint32Array.from(b) }, folds };
}
