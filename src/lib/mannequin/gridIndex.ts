/** The triangles of a closed band of points: `rows` rings of `columns` points, one ring after another, facing out when the columns run anticlockwise seen from the first ring's side. */
export function gridIndex(rows: number, columns: number): number[] {
  const index: number[] = [];
  for (let row = 0; row < rows - 1; row++) for (let k = 0; k < columns; k++) {
    const a = row * columns + k, b = row * columns + ((k + 1) % columns), c = a + columns, d = b + columns;
    index.push(a, c, b, b, c, d);
  }
  return index;
}
