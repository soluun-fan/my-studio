import type { DrapeState } from "@/types/drape";

const SWEEPS = 3;

/**
 * Draws the threads in: no two points sewn together may be further apart than their thread, which shortens smoothly from its
 * first length to nothing in `seconds`. A thread never pays out again: edges that meet early stay together, where they
 * would otherwise slide past each other and twist the seam.
 */
export function pullThreads(p: Float64Array, w: Float64Array, { a, b, start, reach, seconds }: NonNullable<DrapeState["threads"]>, elapsed: number) {
  const t = Math.min(1, elapsed / seconds);
  const left = 1 - t * t * (3 - 2 * t);
  // Where several seams meet, one sweep leaves a gap.
  for (let k = 0; k < a.length * SWEEPS; k++) {
    const s = k % a.length;
    const i = a[s] * 3, j = b[s] * 3, total = w[a[s]] + w[b[s]];
    const dx = p[j] - p[i], dy = p[j + 1] - p[i + 1], dz = p[j + 2] - p[i + 2];
    const apart = Math.sqrt(dx * dx + dy * dy + dz * dz), longest = Math.min(reach[s], start[s] * left);
    reach[s] = Math.min(longest, apart);
    if (apart <= longest || apart < 1e-9 || total === 0) continue;
    const pull = (apart - longest) / apart / total, pi = pull * w[a[s]], pj = pull * w[b[s]];
    p[i] += dx * pi; p[i + 1] += dy * pi; p[i + 2] += dz * pi;
    p[j] -= dx * pj; p[j + 1] -= dy * pj; p[j + 2] -= dz * pj;
  }
}
