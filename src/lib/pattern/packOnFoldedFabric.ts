import { FABRIC_WIDTH_CM } from "@/lib/constants";
import type { PatternPiece } from "@/types/pattern";

/**
 * Fabric length (cm, before shrinkage) to cut a garment with no sleeve: the fabric is folded lengthwise; pieces cut on
 * the fold stack one after another along it, and the other pieces fill the strip beside them in rows (a piece wider
 * than that strip turns 90° if it can).
 */
export function packOnFoldedFabric(pieces: PatternPiece[]): number {
  const foldedWidth = FABRIC_WIDTH_CM / 2;
  const sizes = pieces.map((piece) => ({ fold: piece.cut === "fold", width: piece.bounds.maxX - piece.bounds.minX, height: piece.bounds.maxY - piece.bounds.minY }));
  const folded = sizes.filter((size) => size.fold);
  const foldedHeight = folded.reduce((sum, size) => sum + size.height, 0);
  const strip = foldedWidth - Math.max(0, ...folded.map((size) => size.width));

  const others = sizes
    .filter((size) => !size.fold)
    .map((size) => (size.width > strip && size.height <= strip ? { ...size, width: size.height, height: size.width } : size))
    .sort((a, b) => b.height - a.height);

  let stripHeight = 0;
  let rowWidth = 0;
  let rowHeight = 0;
  for (const size of others) {
    if (rowWidth > 0 && rowWidth + size.width > strip) {
      stripHeight += rowHeight;
      rowWidth = 0;
      rowHeight = 0;
    }
    rowWidth += size.width;
    rowHeight = Math.max(rowHeight, size.height);
  }
  stripHeight += rowHeight;
  return Math.max(foldedHeight, stripHeight);
}
