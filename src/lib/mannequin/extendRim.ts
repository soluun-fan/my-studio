import type { Surface } from "@/types/mannequin";

/** Where row `row` puts the rim point that started at (x, y, z), the `column`-th round the rim. */
type Place = (start: [number, number, number], column: number, row: number) => [number, number, number];

/** Continues a cut surface from its rim by `rows` joined-up rows of points, placed by `place`. Returns the new, still open rim. */
export function extendRim({ positions, triangles, parts }: Surface, rim: number[], rows: number, place: Place): { surface: Surface; rim: number[] } {
  const points = Array.from(positions);
  const faces = Array.from(triangles);
  const size = rim.length;
  let last = rim;
  for (let row = 0; row < rows; row++) {
    const added = rim.map((point, column) => points.push(...place([positions[point * 3], positions[point * 3 + 1], positions[point * 3 + 2]], column, row)) / 3 - 1);
    for (let k = 0; k < size; k++) {
      const after = (k + 1) % size;
      faces.push(last[k], last[after], added[after], last[k], added[after], added[k]);
    }
    last = added;
  }
  const part = parts[rim[0]];
  return { surface: { positions: Float64Array.from(points), triangles: Uint32Array.from(faces), parts: [...parts, ...Array<typeof part>(rows * size).fill(part)] }, rim: last };
}
