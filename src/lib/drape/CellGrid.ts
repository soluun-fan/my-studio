import { cellHash } from "./cellHash";

const BUCKETS = 1 << 15;
/** Farther from the mannequin, or wider, than this (m), cloth has come apart: searching all the space between would never end. */
const FARTHEST = 1000;
const WIDEST = 0.25;

/**
 * Finds what is near a spot: each thing (a point, edge or triangle of the cloth) is filed under the grid cell its middle lies in, with how
 * far it reaches from there. Moving one refiles only that one, so the work follows how much of the cloth moves.
 */
export class CellGrid {
  private readonly head = new Int32Array(BUCKETS).fill(-1);
  private readonly next: Int32Array;
  private readonly previous: Int32Array;
  private readonly bucket: Int32Array;
  /** x, y, z of each thing's middle and how far it reaches from there. */
  private readonly middle: Float64Array;
  private found = new Int32Array(256);
  private widest = 0;
  /** The widest thing may have shrunk: measured again before the next search, as a search reaches only as far as it must. */
  private isWidestStale = false;

  /** `size`: the cells' width. */
  constructor(count: number, private readonly size: number) {
    this.next = new Int32Array(count);
    this.previous = new Int32Array(count);
    this.bucket = new Int32Array(count).fill(-1);
    this.middle = new Float64Array(count * 4);
  }

  place(item: number, x: number, y: number, z: number, radius: number): void {
    const { head, next, previous, bucket, middle, size } = this;
    if (!(Math.abs(x) + Math.abs(y) + Math.abs(z) < FARTHEST && radius < WIDEST)) throw new RangeError("Cloth exceeds the contact grid");
    if (middle[item * 4 + 3] === this.widest && radius < this.widest) this.isWidestStale = true;
    middle[item * 4] = x; middle[item * 4 + 1] = y; middle[item * 4 + 2] = z; middle[item * 4 + 3] = radius;
    if (radius > this.widest) this.widest = radius;
    const to = cellHash(Math.floor(x / size), Math.floor(y / size), Math.floor(z / size), BUCKETS - 1), from = bucket[item];
    if (to === from) return;
    if (from >= 0) {
      if (previous[item] < 0) head[from] = next[item]; else next[previous[item]] = next[item];
      if (next[item] >= 0) previous[next[item]] = previous[item];
    }
    bucket[item] = to;
    previous[item] = -1;
    next[item] = head[to];
    if (head[to] >= 0) previous[head[to]] = item;
    head[to] = item;
  }

  /** Everything that comes within `reach` of the spot, as the first `count` numbers of `found` (good until the next call). */
  around(x: number, y: number, z: number, reach: number): { found: Int32Array; count: number } {
    const { head, next, middle, size } = this;
    if (this.isWidestStale) {
      // A thing stretched once (while the pieces were sewn) would otherwise widen every search after it, 4 times over by the end.
      this.widest = 0;
      for (let at = 3; at < middle.length; at += 4) if (middle[at] > this.widest) this.widest = middle[at];
      this.isWidestStale = false;
    }
    const far = reach + this.widest, x1 = Math.floor((x + far) / size), y1 = Math.floor((y + far) / size), z1 = Math.floor((z + far) / size);
    let count = 0;
    for (let cx = Math.floor((x - far) / size); cx <= x1; cx++) for (let cy = Math.floor((y - far) / size); cy <= y1; cy++) for (let cz = Math.floor((z - far) / size); cz <= z1; cz++) {
      for (let item = head[cellHash(cx, cy, cz, BUCKETS - 1)]; item >= 0; item = next[item]) {
        const at = item * 4, dx = middle[at] - x, dy = middle[at + 1] - y, dz = middle[at + 2] - z, most = reach + middle[at + 3];
        if (dx * dx + dy * dy + dz * dz > most * most) continue;
        if (count === this.found.length) { const longer = new Int32Array(count * 2); longer.set(this.found); this.found = longer; }
        this.found[count++] = item;
      }
    }
    return { found: this.found, count };
  }
}
