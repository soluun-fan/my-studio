import type { BodySection } from "@/types/body";

/**
 * Cuts the body mesh with the horizontal plane at height y and chains the cut into closed loops of (x, z) points:
 * each triangle crossing the plane gives a segment between two of its edges, and segments sharing an edge join.
 */
export function sliceBody(positions: Float64Array, triangles: Uint16Array, y: number): BodySection {
  const pointOfEdge = new Map<number, [number, number]>();
  const links = new Map<number, number[]>();
  const edgeKey = (a: number, b: number) => (a < b ? a * 65536 + b : b * 65536 + a);
  for (let t = 0; t < triangles.length; t += 3) {
    const crossing: number[] = [];
    for (let k = 0; k < 3; k++) {
      const a = triangles[t + k], b = triangles[t + ((k + 1) % 3)];
      const ya = positions[a * 3 + 1] - y, yb = positions[b * 3 + 1] - y;
      if ((ya < 0) === (yb < 0)) continue;
      const key = edgeKey(a, b);
      if (!pointOfEdge.has(key)) {
        const s = ya / (ya - yb);
        pointOfEdge.set(key, [positions[a * 3] + (positions[b * 3] - positions[a * 3]) * s, positions[a * 3 + 2] + (positions[b * 3 + 2] - positions[a * 3 + 2]) * s]);
      }
      crossing.push(key);
    }
    if (crossing.length !== 2) continue;
    const [p, q] = crossing;
    links.set(p, [...(links.get(p) ?? []), q]);
    links.set(q, [...(links.get(q) ?? []), p]);
  }
  const loops: Float64Array[] = [];
  const seen = new Set<number>();
  for (const start of links.keys()) {
    if (seen.has(start)) continue;
    const loop: number[] = [];
    let previous = -1, current = start;
    while (!seen.has(current)) {
      seen.add(current);
      loop.push(...pointOfEdge.get(current)!);
      const next = (links.get(current) ?? []).find((candidate) => candidate !== previous && !seen.has(candidate));
      if (next === undefined) break;
      previous = current; current = next;
    }
    if (loop.length >= 6) loops.push(Float64Array.from(loop));
  }
  return { y, loops };
}
