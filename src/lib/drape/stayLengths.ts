import type { StayLengths } from "@/types/construction";
import type { DrapeMesh } from "@/types/drape";

/** Reinforced weft rows, including the finely sampled edges that hold gathered seams. */
export function stayLengths({ stays, triangles, corners }: DrapeMesh): StayLengths | undefined {
  if (!stays) return undefined;
  const edges = new Map<string, { a: number; b: number; rest: number; limit: number }>();
  stays.forEach((stay, t) => {
    if (!stay) return;
    for (let k = 0; k < 3; k++) {
      const next = (k + 1) % 3;
      const dx = corners[t * 6 + next * 2] - corners[t * 6 + k * 2];
      const dy = corners[t * 6 + next * 2 + 1] - corners[t * 6 + k * 2 + 1];
      if (Math.abs(dx) < 1e-9 || Math.abs(dy) > Math.abs(dx) * 0.1) continue;
      const a = triangles[t * 3 + k], b = triangles[t * 3 + next];
      edges.set(a < b ? `${a},${b}` : `${b},${a}`, { a, b, rest: Math.hypot(dx, dy), limit: stay.stretchLimit });
    }
  });
  const values = [...edges.values()];
  return {
    a: Uint32Array.from(values, (edge) => edge.a), b: Uint32Array.from(values, (edge) => edge.b),
    rest: Float64Array.from(values, (edge) => edge.rest), limit: Float64Array.from(values, (edge) => edge.limit),
  };
}
