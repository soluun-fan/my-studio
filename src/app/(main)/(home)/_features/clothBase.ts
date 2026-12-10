import { pointInPolygon } from "@/lib/dress/geometry/pointInPolygon";
import type { ClothBase } from "@/types/clothStory";
import type { ClothQuarters } from "./clothQuarters";
import { displayDepth } from "./displayDepth";

/** Loose cloth beyond the block on every side (mm): what the cut takes away. */
const MARGIN = 70;

/** Grid values from −low to +high with one line exactly on 0 (the fold lines must crease on a grid line). */
const axis = (low: number, high: number, cell: number) => {
  const below = Math.max(1, Math.ceil(low / cell));
  const above = Math.max(1, Math.ceil(high / cell));
  return [...Array.from({ length: below }, (_, i) => -low + (i * low) / below), ...Array.from({ length: above + 1 }, (_, i) => (i * high) / above)];
};

/**
 * The whole length of cloth as a grid (mm): every triangle, those touching the deel (kept) and those touching the
 * offcut (falls away at the cut). Both share vertices, so the cloth is one sheet until the cut; the exact edge is
 * drawn by a mask, not by the grid.
 */
export function clothBase(quarters: ClothQuarters, cell: number): ClothBase {
  const reachU = Math.max(...quarters.front.map((p) => p.x)) + MARGIN;
  const reachV = Math.max(...quarters.front.map((p) => p.y)) + MARGIN;
  const us = axis(reachU, reachU, cell);
  const vs = axis(reachV, reachV, cell);
  const columns = us.length;
  const count = columns * vs.length;
  const pattern = new Float32Array(count * 2);
  const depth = new Float32Array(count);
  const inside = new Uint8Array(count);

  vs.forEach((v, row) =>
    us.forEach((u, column) => {
      const at = row * columns + column;
      const q = { x: Math.abs(u), y: v };
      pattern[at * 2] = u;
      pattern[at * 2 + 1] = v;
      inside[at] = pointInPolygon(q, v >= 0 ? quarters.front : quarters.back) ? 1 : 0;
      // Outside the cut there is no body to stand round: keeps the cut edge clean when inflated.
      depth[at] = inside[at] ? displayDepth(q.x, Math.abs(v), quarters.seam) : 0;
    }),
  );

  // A vertex just outside the cut takes its inside neighbours' depth, so edge triangles do not flap.
  const edge = depth.slice();
  for (let at = 0; at < count; at++) {
    if (inside[at]) continue;
    const near = [at - 1, at + 1, at - columns, at + columns].filter((n) => n >= 0 && n < count && inside[n]);
    if (near.length) edge[at] = near.reduce((sum, n) => sum + depth[n], 0) / near.length;
  }
  depth.set(edge);

  const all: number[] = [];
  const garment: number[] = [];
  const offcut: number[] = [];
  for (let row = 0; row < vs.length - 1; row++) {
    for (let column = 0; column < columns - 1; column++) {
      const a = row * columns + column;
      const quad = [a, a + 1, a + columns, a + columns + 1];
      const kept = quad.some((i) => inside[i]);
      const cut = quad.some((i) => !inside[i]);
      for (const triangle of [[a, a + columns, a + 1], [a + 1, a + columns, a + columns + 1]]) {
        all.push(...triangle);
        if (kept) garment.push(...triangle);
        if (cut) offcut.push(...triangle);
      }
    }
  }

  return {
    pattern,
    depth,
    all: Uint32Array.from(all),
    garment: Uint32Array.from(garment),
    offcut: Uint32Array.from(offcut),
    bounds: [-reachU, -reachV, 2 * reachU, 2 * reachV],
  };
}
