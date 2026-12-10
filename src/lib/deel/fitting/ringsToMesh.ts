import type { PlainMesh, Ring } from "@/types/deelFitting";

/** Joins rings of equal point count, each closed round, into a tube of triangles (open at both ends). */
export function ringsToMesh(rings: Ring[]): PlainMesh {
  const count = rings[0]?.length ?? 0;
  const positions = rings.flatMap((ring) => ring.flat());
  const indices: number[] = [];
  for (let r = 0; r + 1 < rings.length; r++) {
    for (let k = 0; k < count; k++) {
      const a = r * count + k;
      const b = r * count + ((k + 1) % count);
      const c = a + count;
      const d = b + count;
      indices.push(a, c, b, b, c, d);
    }
  }
  return { positions, indices };
}
