import type { ClothState } from "@/types/cloth";

/** Radial collision surface for the bodice, so a hanging sleeve stays outside the garment as well as the form. */
export function createClothCollider(state: ClothState) {
  const patch = state.bodyPatch;
  if (!patch) return () => {};
  const { positions: p } = state;
  const { start, rows, columns } = patch;
  const at = (r: number, c: number) => (start + r * columns + (c % columns)) * 3;
  const heights = Array.from({ length: rows + 1 }, (_, row) => {
    let sum = 0;
    for (let col = 0; col < columns; col++) sum += p[at(row, col) + 1];
    return sum / columns;
  });
  return (points: Float32Array | Float64Array, index: number) => {
    const y = points[index + 1];
    if (y > heights[0] || y < heights[rows]) return;
    let row = 0;
    while (row < rows - 1 && heights[row + 1] > y) row++;
    const t = Math.min(1, Math.max(0, (heights[row] - y) / Math.max(1e-6, heights[row] - heights[row + 1])));
    const x = points[index], z = points[index + 2];
    const a = Math.max(0.01, Math.abs(p[at(row, columns / 4)]));
    const b = Math.max(0.01, Math.abs(p[at(row, 0) + 2]));
    const column = ((Math.atan2(x / a, z / b) / (2 * Math.PI) + 1) % 1) * columns;
    const c = Math.floor(column), u = column - c;
    const i0 = at(row, c), i1 = at(row, c + 1), i2 = at(row + 1, c), i3 = at(row + 1, c + 1);
    const sx = (1 - t) * (p[i0] * (1 - u) + p[i1] * u) + t * (p[i2] * (1 - u) + p[i3] * u);
    const sz = (1 - t) * (p[i0 + 2] * (1 - u) + p[i1 + 2] * u) + t * (p[i2 + 2] * (1 - u) + p[i3 + 2] * u);
    const radius = Math.sqrt(x * x + z * z);
    const limit = Math.sqrt(sx * sx + sz * sz) + 0.006;
    if (radius >= limit || radius < 1e-9) return;
    points[index] *= limit / radius;
    points[index + 2] *= limit / radius;
  };
}
