import { FABRIC_WIDTH_CM } from "@/lib/constants";
import type { PatternPiece } from "@/types/pattern";

/**
 * Fabric length (cm, before shrinkage) with both selvedges folded to the centre: two folds, each with a double strip a quarter of
 * the width wide. Pieces cut on the fold go on either fold, side by side; the others (cut double, so a pair comes out mirrored)
 * stack in whichever strip is shorter, turned 90° if that fits. Infinity when a piece is too wide for a strip.
 */
export function packOnCentreFolds(pieces: PatternPiece[]): number {
  const strip = FABRIC_WIDTH_CM / 4;
  const sizes = pieces.map((piece) => ({ fold: piece.cut === "fold", width: piece.bounds.maxX - piece.bounds.minX, height: piece.bounds.maxY - piece.bounds.minY }));
  const columns = [0, 0];
  const place = (height: number) => {
    const shorter = columns[0] <= columns[1] ? 0 : 1;
    columns[shorter] += height;
  };
  const folded = sizes.filter((size) => size.fold).sort((a, b) => b.height - a.height);
  if (folded.some((size) => size.width > strip)) return Infinity;
  folded.forEach((size) => place(size.height));
  for (const size of sizes.filter((other) => !other.fold).sort((a, b) => b.height - a.height)) {
    if (size.width <= strip) place(size.height);
    else if (size.height <= strip) place(size.width);
    else return Infinity;
  }
  return Math.max(...columns);
}
