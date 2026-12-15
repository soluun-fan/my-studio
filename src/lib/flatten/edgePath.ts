import type { CuttableMesh } from "./CuttableMesh";

/**
 * The shortest way from one mesh point to another along mesh edges (Dijkstra), both ends included; null if they are not
 * connected. The pen line's fallback where following the surface plane fails (a rim of the mesh, a very sharp fold).
 */
export function edgePath(mesh: CuttableMesh, from: number, to: number): number[] | null {
  const distance = new Map<number, number>([[from, 0]]);
  const previous = new Map<number, number>();
  const done = new Set<number>();
  // A binary heap of [distance, point].
  const heap: [number, number][] = [[0, from]];
  const push = (item: [number, number]) => {
    heap.push(item);
    for (let i = heap.length - 1; i > 0; ) {
      const parent = (i - 1) >> 1;
      if (heap[parent][0] <= heap[i][0]) break;
      [heap[parent], heap[i]] = [heap[i], heap[parent]];
      i = parent;
    }
  };
  const pop = (): [number, number] => {
    const top = heap[0], last = heap.pop()!;
    if (heap.length === 0) return top;
    heap[0] = last;
    for (let i = 0; ; ) {
      const left = i * 2 + 1, right = left + 1;
      let least = i;
      if (left < heap.length && heap[left][0] < heap[least][0]) least = left;
      if (right < heap.length && heap[right][0] < heap[least][0]) least = right;
      if (least === i) break;
      [heap[least], heap[i]] = [heap[i], heap[least]];
      i = least;
    }
    return top;
  };
  while (heap.length > 0) {
    const [reached, point] = pop();
    if (done.has(point)) continue;
    done.add(point);
    if (point === to) break;
    const here = mesh.point(point);
    for (const t of mesh.trianglesAround(point)) {
      for (const next of mesh.corners(t)) {
        if (next === point || done.has(next)) continue;
        const there = mesh.point(next);
        const length = reached + Math.hypot(there[0] - here[0], there[1] - here[1], there[2] - here[2]);
        if (length >= (distance.get(next) ?? Infinity)) continue;
        distance.set(next, length);
        previous.set(next, point);
        push([length, next]);
      }
    }
  }
  if (!done.has(to)) return null;
  const path = [to];
  while (path[0] !== from) path.unshift(previous.get(path[0])!);
  return path;
}
