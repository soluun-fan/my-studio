import type { ElasticChain } from "@/types/layers";

/**
 * Elastic along an edge (D5): each pair of neighbouring points is drawn towards its rest length (shorter than cut), `strength` of
 * the way each substep, the move shared by inverse mass. Only pulls in: elastic stretched open gives, but never pushes apart.
 */
export function solveElasticEdges(p: Float64Array, w: Float64Array, { a, b, rest, strength }: ElasticChain) {
  for (let k = 0; k < a.length; k++) {
    const i = a[k] * 3, j = b[k] * 3, total = w[a[k]] + w[b[k]];
    const dx = p[j] - p[i], dy = p[j + 1] - p[i + 1], dz = p[j + 2] - p[i + 2];
    const length = Math.hypot(dx, dy, dz);
    if (length <= rest[k] || total === 0) continue;
    const correction = (strength[k] * (length - rest[k])) / (length * total);
    const one = correction * w[a[k]], other = correction * w[b[k]];
    p[i] += dx * one; p[i + 1] += dy * one; p[i + 2] += dz * one;
    p[j] -= dx * other; p[j + 1] -= dy * other; p[j + 2] -= dz * other;
  }
}
