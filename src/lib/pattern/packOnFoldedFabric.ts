import { FABRIC_WIDTH_CM } from "@/lib/constants";
import type { PatternPiece } from "@/types/pattern";

type Size = { width: number; height: number };
type Row = Size & { room: number };

/**
 * Fabric length (cm, before shrinkage) to cut a garment with no sleeve: the fabric is folded lengthwise; pieces cut on the fold
 * stack one after another along it, and the other pieces go in rows in the strip beside them, then, past the fold pieces, in rows
 * across the whole folded width. Tallest first, each into the first row it fits (2026-12-23: only the newest row was tried, so the
 * хантааз's inner front facing took a 60 cm row of its own and its 58 cm vest asked for 3.0 m). A piece wider than its strip turns 90°
 * if it can.
 */
export function packOnFoldedFabric(pieces: PatternPiece[]): number {
  const foldedWidth = FABRIC_WIDTH_CM / 2;
  const sizes = pieces.map((piece) => ({ fold: piece.cut === "fold", width: piece.bounds.maxX - piece.bounds.minX, height: piece.bounds.maxY - piece.bounds.minY }));
  const folded = sizes.filter((size) => size.fold);
  const foldedHeight = folded.reduce((sum, size) => sum + size.height, 0);
  const strip = foldedWidth - Math.max(0, ...folded.map((size) => size.width));
  const beside: Row[] = [], below: Row[] = [];
  const turned = (size: Size, room: number): Size => (size.width > room && size.height <= room ? { width: size.height, height: size.width } : size);
  const heightOf = (rows: Row[]) => rows.reduce((sum, row) => sum + row.height, 0);

  for (const size of sizes.filter((other) => !other.fold).sort((a, b) => b.height - a.height)) {
    const besideSize = turned(size, strip), belowSize = turned(size, foldedWidth);
    const open = beside.find((row) => row.room >= besideSize.width) ?? below.find((row) => row.room >= belowSize.width);
    if (open) {
      const placed = beside.includes(open) ? besideSize : belowSize;
      open.room -= placed.width;
      open.height = Math.max(open.height, placed.height);
      continue;
    }
    // A new row beside the fold pieces while they still run alongside and it fits there; else across the whole width below them.
    if (besideSize.width <= strip && heightOf(beside) < foldedHeight) beside.push({ ...besideSize, room: strip - besideSize.width });
    else if (foldedHeight === 0 || besideSize.width <= strip && belowSize.width > foldedWidth) beside.push({ ...besideSize, room: strip - besideSize.width });
    else below.push({ ...belowSize, room: foldedWidth - belowSize.width });
  }
  return Math.max(foldedHeight, heightOf(beside)) + heightOf(below);
}
