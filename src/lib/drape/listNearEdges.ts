import type { SelfContact } from "@/types/contact";
import { growList } from "./growList";
import { keepPairs } from "./keepPairs";
import { segmentGap } from "./segmentGap";

/**
 * Brings the list of near edges up to date: every pair within `reach` of each other that are not neighbours in the mesh. Only edges
 * with a moved end (`near.moved`) are looked up again; pairs of two others are kept.
 */
export function listNearEdges({ ringStart, ringList, reach, mark, edges, near, own }: SelfContact) {
  const { moved, builtAt: p, edgeGrid } = near, edgeCount = edges.a.length;
  const hasMoved = (edge: number) => moved[edges.a[edge]] === 1 || moved[edges.b[edge]] === 1;
  near.edgeCount = keepPairs(near.edges, near.edgeCount, (one, other) => hasMoved(one) || hasMoved(other));
  const middle = (edge: number, axis: number) => (p[edges.a[edge] * 3 + axis] + p[edges.b[edge] * 3 + axis]) / 2;
  const half = (edge: number) => {
    const a = edges.a[edge] * 3, b = edges.b[edge] * 3;
    return Math.sqrt((p[b] - p[a]) ** 2 + (p[b + 1] - p[a + 1]) ** 2 + (p[b + 2] - p[a + 2]) ** 2) / 2;
  };
  mark.fill(-1);
  for (let edge = 0; edge < edgeCount; edge++) if (hasMoved(edge)) edgeGrid.place(edge, middle(edge, 0), middle(edge, 1), middle(edge, 2), half(edge));
  for (let edge = 0; edge < edgeCount; edge++) {
    if (!hasMoved(edge)) continue;
    const ia = edges.a[edge], ib = edges.b[edge];
    for (const v of [ia, ib]) {
      mark[v] = edge;
      for (let k = ringStart[v]; k < ringStart[v + 1]; k++) mark[ringList[k]] = edge;
    }
    const { found, count } = edgeGrid.around(middle(edge, 0), middle(edge, 1), middle(edge, 2), half(edge) + reach);
    for (let k = 0; k < count; k++) {
      const other = found[k], ic = edges.a[other], id = edges.b[other];
      // Two moved edges would find each other twice.
      if (mark[ic] === edge || mark[id] === edge || (other < edge && hasMoved(other))) continue;
      // Cloth worn underneath is finer than this garment's: its points against this one's triangles, and this one's against its triangles, catch every crossing.
      if ((ia >= own && ib >= own) || (ic >= own && id >= own) || segmentGap(p, ia * 3, ib * 3, ic * 3, id * 3) > reach * reach) continue;
      near.edges = growList(near.edges, near.edgeCount + 2);
      near.edges[near.edgeCount++] = edge; near.edges[near.edgeCount++] = other;
    }
  }
}
