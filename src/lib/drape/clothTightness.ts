import type { DrapeState } from "@/types/drape";

/** Stretch that counts as fully tight: 10% more than the cloth was cut. */
const TIGHT = 0.1;

/**
 * How tight the garment sits at each particle: 0 where the cloth round the body is no wider than it was cut, 1 where it is
 * stretched by 10% or more. Only the stretch across the grain, which runs round body, arm or leg, says how it fits: along the
 * grain the cloth mostly carries its own weight, and the solver stretches it there more than real cloth. Each particle takes the mean of the triangles round it.
 */
export function clothTightness({ positions: p, inverseMass, grain: { triangles, restInverse: d } }: Pick<DrapeState, "positions" | "inverseMass" | "grain">): Float32Array {
  const sum = new Float32Array(inverseMass.length), count = new Uint8Array(inverseMass.length);
  for (let t = 0; t < triangles.length / 3; t++) {
    const a = triangles[t * 3] * 3, b = triangles[t * 3 + 1] * 3, c = triangles[t * 3 + 2] * 3, k1 = d[t * 4], k2 = d[t * 4 + 2];
    const x = (p[b] - p[a]) * k1 + (p[c] - p[a]) * k2, y = (p[b + 1] - p[a + 1]) * k1 + (p[c + 1] - p[a + 1]) * k2, z = (p[b + 2] - p[a + 2]) * k1 + (p[c + 2] - p[a + 2]) * k2;
    const stretch = Math.sqrt(x * x + y * y + z * z) - 1;
    for (let k = 0; k < 3; k++) { sum[triangles[t * 3 + k]] += stretch; count[triangles[t * 3 + k]]++; }
  }
  return sum.map((total, v) => Math.min(1, Math.max(0, total / (count[v] || 1) / TIGHT)));
}
