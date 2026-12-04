import type { ClothBinding, ClothPatch } from "@/types/cloth";

/** Uniform cubic B-spline basis for the four cage lines around a point (t in [0, 1) past the second one). */
const basis = (t: number) => [(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t ** 2 + 4) / 6, (-3 * t ** 3 + 3 * t ** 2 + 3 * t + 1) / 6, t ** 3 / 6];

/**
 * Displacement transfer from a coarse periodic simulation cage to a render vertex, by a cubic B-spline over the
 * 4 × 4 surrounding cage points. Bilinear transfer bends the detailed mesh only along cage lines, which shows as
 * straight creases and streaks; the B-spline keeps it smooth (C2), so folds read as rounded cloth.
 */
export function gridBinding(patch: ClothPatch, row: number, column: number): ClothBinding {
  const r = Math.min(patch.rows, Math.max(0, row));
  const c = ((column % patch.columns) + patch.columns) % patch.columns;
  const r0 = Math.min(patch.rows - 1, Math.floor(r));
  const c0 = Math.floor(c);
  const rowWeights = basis(r - r0);
  const columnWeights = basis(c - c0);
  const at = (y: number, x: number) => {
    const clamped = Math.min(patch.rows, Math.max(0, y));
    return patch.start + clamped * patch.columns + (((x % patch.columns) + patch.columns) % patch.columns);
  };
  const ids: number[] = [];
  const weights: number[] = [];
  for (let dy = 0; dy < 4; dy++) {
    for (let dx = 0; dx < 4; dx++) {
      ids.push(at(r0 - 1 + dy, c0 - 1 + dx));
      weights.push(rowWeights[dy] * columnWeights[dx]);
    }
  }
  return { ids, weights };
}
