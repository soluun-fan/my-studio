import type { SeamThreads } from "@/types/drape";

/**
 * Each particle's mesh neighbourhood: every particle at most `depth` edges away (itself excluded), as compressed
 * rows (`list[start[v]] … list[start[v + 1] − 1]`, the `nearest[v]` direct neighbours first). Cloth never collides with its own neighbourhood: those triangles
 * touch it through the cloth itself. Points joined by `threads` count as neighbours too: cloth about to be sewn together.
 */
export function meshRings(triangles: Uint32Array, count: number, depth: number, threads?: SeamThreads) {
  const near: Set<number>[] = Array.from({ length: count }, () => new Set<number>());
  for (let t = 0; t < triangles.length; t += 3) {
    for (let k = 0; k < 3; k++) {
      near[triangles[t + k]].add(triangles[t + ((k + 1) % 3)]);
      near[triangles[t + k]].add(triangles[t + ((k + 2) % 3)]);
    }
  }
  threads?.a.forEach((a, s) => { near[a].add(threads.b[s]); near[threads.b[s]].add(a); });
  const start = new Uint32Array(count + 1);
  const rows: number[][] = [];
  for (let v = 0; v < count; v++) {
    const ring = new Set<number>([v]);
    let front = [v];
    for (let step = 0; step < depth; step++) {
      const next: number[] = [];
      for (const u of front) for (const n of near[u]) if (!ring.has(n)) { ring.add(n); next.push(n); }
      front = next;
    }
    ring.delete(v);
    rows.push([...ring]);
    start[v + 1] = start[v] + ring.size;
  }
  const list = new Uint32Array(start[count]);
  rows.forEach((row, v) => list.set(row, start[v]));
  return { start, list, nearest: Uint32Array.from(near, (points) => points.size) };
}
