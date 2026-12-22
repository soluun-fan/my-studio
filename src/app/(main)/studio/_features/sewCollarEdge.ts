import type { DrapedGarment } from "@/types/drape";
import { sewBoundaryLoop } from "./sewBoundaryLoop";

/** A collar border point this far (m) from all body cloth is on its free edge, not its neck seam. */
const FREE = 0.006;

/**
 * The stand collar's free edge (its top and both front ends), the edge the piping goes round, as vertex ids of the collar in order:
 * the longest run of its border that keeps clear of the body pieces it is sewn to, starting at its end nearer the front.
 */
export function sewCollarEdge(garment: DrapedGarment, collar: number, body: number[]): number[] {
  const part = garment.parts[collar];
  const loop = sewBoundaryLoop(part.index);
  const free = loop.map((v) => {
    const [x, y, z] = part.position.slice(v * 3, v * 3 + 3);
    return body.every((b) => {
      const p = garment.parts[b].position;
      for (let w = 0; w < p.length; w += 3) if ((p[w] - x) ** 2 + (p[w + 1] - y) ** 2 + (p[w + 2] - z) ** 2 < FREE * FREE) return false;
      return true;
    });
  });
  // Start the walk at a seam point, so no free run is split where the loop closes.
  const start = Math.max(0, free.indexOf(false));
  let best: number[] = [], run: number[] = [];
  for (let k = 0; k <= loop.length; k++) {
    const at = (start + k) % loop.length;
    if (k < loop.length && free[at]) run.push(loop[at]);
    else { if (run.length > best.length) best = run; run = []; }
  }
  const z = (v: number) => part.position[v * 3 + 2];
  return best.length && z(best[0]) < z(best.at(-1)!) ? best.reverse() : best;
}
