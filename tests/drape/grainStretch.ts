import type { CutGarment } from "@/lib/garment/cutGarment";
import { grainStrain } from "@/lib/drape/grainStrain";
import type { GrainConstraints } from "@/types/drape";
import type { GarmentDesign } from "@/types/garment";

export type PieceStretch = { key: string; mean: number; p99: number; max: number };

/**
 * Stretch along the grain (pattern y: warp, wales) of every piece of a sewn garment, as a share of the flat length:
 * mean, 99th percentile and largest over its triangles. Triangles are in piece order, as `clothOf` lays them down.
 */
export function grainStretch(design: GarmentDesign, cut: CutGarment, grain: GrainConstraints, positions: Float64Array): PieceStretch[] {
  let first = 0;
  return design.pieces.map((piece, k) => {
    const count = cut.panels[k].triangles.length / 3;
    const stretch: number[] = [];
    for (let t = first; t < first + count; t++) {
      const [, along] = grainStrain(positions, grain.triangles[t * 3], grain.triangles[t * 3 + 1], grain.triangles[t * 3 + 2], grain.restInverse, t * 4);
      if (Number.isFinite(along) && along > 0) stretch.push(along - 1);
    }
    first += count;
    stretch.sort((a, b) => a - b);
    const mean = stretch.reduce((sum, value) => sum + value, 0) / (stretch.length || 1);
    return { key: piece.key, mean, p99: stretch[Math.floor(stretch.length * 0.99)] ?? 0, max: stretch[stretch.length - 1] ?? 0 };
  });
}
