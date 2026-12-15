/**
 * A square sparse matrix gathered from (row, column, value) entries, duplicates summed, stored row by row (CSR). Enough for
 * the flatten engine's least-squares and Laplacian systems: multiply by a vector and read the diagonal.
 */
export class SparseMatrix {
  readonly size: number;
  private readonly starts: Uint32Array;
  private readonly columns: Uint32Array;
  private readonly values: Float64Array;

  constructor(size: number, entries: Iterable<[number, number, number]>) {
    this.size = size;
    const rows: Map<number, number>[] = Array.from({ length: size }, () => new Map());
    for (const [row, column, value] of entries) {
      if (value === 0) continue;
      const line = rows[row];
      line.set(column, (line.get(column) ?? 0) + value);
    }
    this.starts = new Uint32Array(size + 1);
    rows.forEach((line, row) => { this.starts[row + 1] = this.starts[row] + line.size; });
    this.columns = new Uint32Array(this.starts[size]);
    this.values = new Float64Array(this.starts[size]);
    rows.forEach((line, row) => {
      let at = this.starts[row];
      for (const [column, value] of [...line].sort((a, b) => a[0] - b[0])) {
        this.columns[at] = column;
        this.values[at++] = value;
      }
    });
  }

  /** out = this × vector. */
  multiply(vector: Float64Array, out = new Float64Array(this.size)): Float64Array {
    for (let row = 0; row < this.size; row++) {
      let sum = 0;
      for (let k = this.starts[row]; k < this.starts[row + 1]; k++) sum += this.values[k] * vector[this.columns[k]];
      out[row] = sum;
    }
    return out;
  }

  diagonal(): Float64Array {
    const out = new Float64Array(this.size);
    for (let row = 0; row < this.size; row++) {
      for (let k = this.starts[row]; k < this.starts[row + 1]; k++) if (this.columns[k] === row) out[row] = this.values[k];
    }
    return out;
  }
}
