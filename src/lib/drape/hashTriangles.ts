import type { SelfContact } from "@/types/drape";
import { cellHash } from "./cellHash";

/**
 * Sorts every triangle into the hash buckets of the grid cells its box (grown by the contact distance) covers, by
 * counting sort into the contact's reusable buffers: bucket h then holds `entries[cellStart[h]] …
 * entries[cellStart[h + 1] − 1]`. A point then only meets the triangles listed in its own cell's bucket.
 */
export function hashTriangles(p: Float64Array, triangles: Uint32Array, contact: SelfContact) {
  const { cellSize, distance, cellStart } = contact;
  const mask = cellStart.length - 2;
  const cell = (value: number) => Math.floor(value / cellSize);
  const visit = (t: number, addTo: (bucket: number) => void) => {
    const a = triangles[t] * 3, b = triangles[t + 1] * 3, c = triangles[t + 2] * 3;
    const low = (k: number) => cell(Math.min(p[a + k], p[b + k], p[c + k]) - distance);
    const high = (k: number) => cell(Math.max(p[a + k], p[b + k], p[c + k]) + distance);
    const x1 = high(0), y1 = high(1), z1 = high(2);
    for (let ix = low(0); ix <= x1; ix++) {
      for (let iy = low(1); iy <= y1; iy++) for (let iz = low(2); iz <= z1; iz++) addTo(cellHash(ix, iy, iz, mask));
    }
  };
  cellStart.fill(0);
  for (let t = 0; t < triangles.length; t += 3) visit(t, (bucket) => cellStart[bucket]++);
  let total = 0;
  for (let h = 0; h <= mask; h++) { total += cellStart[h]; cellStart[h] = total; }
  cellStart[mask + 1] = total;
  if (contact.entries.length < total) contact.entries = new Uint32Array(total * 2);
  const { entries } = contact;
  for (let t = 0; t < triangles.length; t += 3) visit(t, (bucket) => { entries[--cellStart[bucket]] = t; });
}
