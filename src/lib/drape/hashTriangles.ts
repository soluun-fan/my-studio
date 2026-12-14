import type { SelfContact } from "@/types/drape";
import { cellHash } from "./cellHash";

/**
 * Sorts every triangle into the hash buckets of the grid cells its box (grown by the contact distance) covers, by
 * counting sort into the contact's reusable buffers: bucket h then holds `entries[cellStart[h]] …
 * entries[cellStart[h + 1] − 1]`. A point then only meets the triangles listed in its own cell's bucket.
 */
export function hashTriangles(p: Float64Array, triangles: Uint32Array, contact: SelfContact) {
  const { cellSize, distance, cellStart, boxes } = contact;
  const mask = cellStart.length - 2;
  cellStart.fill(0);
  for (let t = 0; t < triangles.length; t += 3) {
    const a = triangles[t] * 3, b = triangles[t + 1] * 3, c = triangles[t + 2] * 3;
    for (let k = 0; k < 3; k++) {
      const pa = p[a + k], pb = p[b + k], pc = p[c + k];
      if (!Number.isFinite(pa) || !Number.isFinite(pb) || !Number.isFinite(pc)) throw new RangeError("Cloth positions are not finite");
      boxes[t * 2 + k] = Math.floor((Math.min(pa, pb, pc) - distance) / cellSize);
      boxes[t * 2 + 3 + k] = Math.floor((Math.max(pa, pb, pc) + distance) / cellSize);
    }
    const x1 = boxes[t * 2 + 3], y1 = boxes[t * 2 + 4], z1 = boxes[t * 2 + 5];
    // A diverged constraint must fail promptly, rather than block the worker while hashing kilometres of space.
    const cells = (x1 - boxes[t * 2] + 1) * (y1 - boxes[t * 2 + 1] + 1) * (z1 - boxes[t * 2 + 2] + 1);
    if (cells > 1_000_000 || cells <= 0) throw new RangeError("Cloth triangle exceeds the collision grid budget");
    for (let ix = boxes[t * 2]; ix <= x1; ix++) {
      for (let iy = boxes[t * 2 + 1]; iy <= y1; iy++) for (let iz = boxes[t * 2 + 2]; iz <= z1; iz++) cellStart[cellHash(ix, iy, iz, mask)]++;
    }
  }
  let total = 0;
  for (let h = 0; h <= mask; h++) { total += cellStart[h]; cellStart[h] = total; }
  cellStart[mask + 1] = total;
  if (contact.entries.length < total) contact.entries = new Uint32Array(total * 2);
  const { entries } = contact;
  for (let t = 0; t < triangles.length; t += 3) {
    const x1 = boxes[t * 2 + 3], y1 = boxes[t * 2 + 4], z1 = boxes[t * 2 + 5];
    for (let ix = boxes[t * 2]; ix <= x1; ix++) {
      for (let iy = boxes[t * 2 + 1]; iy <= y1; iy++) for (let iz = boxes[t * 2 + 2]; iz <= z1; iz++) entries[--cellStart[cellHash(ix, iy, iz, mask)]] = t;
    }
  }
}
