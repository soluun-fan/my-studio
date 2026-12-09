import type { DrapeState } from "@/types/drape";

/**
 * Stretch of the cloth at each particle, the mean of the triangles round it: across the grain (`across`, 0.05 is 5% longer than cut),
 * and the larger of the two grains' stretch as a share of the stretch the cloth allows there before its yarns lock (`limit`, 1 at the
 * limit; the solver's own limits, so a rib band or elastic counts as itself).
 */
export function grainStretch({ positions: p, inverseMass, grain: { triangles, restInverse: d, limit: lockUp } }: Pick<DrapeState, "positions" | "inverseMass" | "grain">) {
  const count = inverseMass.length, across = new Float32Array(count), limit = new Float32Array(count), seen = new Uint8Array(count);
  const column = (a: number, b: number, c: number, k1: number, k2: number) =>
    Math.hypot((p[b] - p[a]) * k1 + (p[c] - p[a]) * k2, (p[b + 1] - p[a + 1]) * k1 + (p[c + 1] - p[a + 1]) * k2, (p[b + 2] - p[a + 2]) * k1 + (p[c + 2] - p[a + 2]) * k2) - 1;
  for (let t = 0; t < triangles.length / 3; t++) {
    const a = triangles[t * 3] * 3, b = triangles[t * 3 + 1] * 3, c = triangles[t * 3 + 2] * 3;
    const weft = column(a, b, c, d[t * 4], d[t * 4 + 2]), warp = column(a, b, c, d[t * 4 + 1], d[t * 4 + 3]);
    const share = Math.max(weft / (lockUp[t * 2] - 1), warp / (lockUp[t * 2 + 1] - 1), 0);
    for (let k = 0; k < 3; k++) { const v = triangles[t * 3 + k]; across[v] += weft; limit[v] += share; seen[v]++; }
  }
  for (let v = 0; v < count; v++) { across[v] = Math.max(0, across[v] / (seen[v] || 1)); limit[v] /= seen[v] || 1; }
  return { across, limit };
}
