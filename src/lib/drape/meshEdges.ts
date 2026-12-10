import type { MeshEdges } from "@/types/contact";

/** Every edge of the mesh once, with the one or two triangles beside it (as offsets into `triangles`, −1 for none). */
export function meshEdges(triangles: Uint32Array): MeshEdges {
  const known = new Map<number, number>();
  const a: number[] = [], b: number[] = [], beside: number[] = [];
  const most = triangles.reduce((top, v) => Math.max(top, v), 0) + 1;
  for (let t = 0; t < triangles.length; t += 3) {
    for (let k = 0; k < 3; k++) {
      const from = triangles[t + k], to = triangles[t + ((k + 1) % 3)];
      const id = Math.min(from, to) * most + Math.max(from, to), edge = known.get(id);
      if (edge !== undefined) { if (beside[edge * 2 + 1] < 0) beside[edge * 2 + 1] = t; continue; }
      known.set(id, a.length);
      a.push(from); b.push(to); beside.push(t, -1);
    }
  }
  return { a: Uint32Array.from(a), b: Uint32Array.from(b), beside: Int32Array.from(beside) };
}
