import { edgeLoopOf } from "@/lib/sewing/edgeLoopOf";
import { splitPieceEdges } from "@/lib/sewing/splitPieceEdges";
import type { GarmentPiece, GarmentSeam } from "@/types/garment";

type Sewn = { pieces: GarmentPiece[]; seams: GarmentSeam[] };

/**
 * A cut garment with one edge divided at `share` (0 … 1 of its length in the direction it is sewn), so a part's panels can join there. What
 * the edge is already sewn to is divided at the same share, and their seam becomes two. `parts`: the edge's two names, in its own direction.
 */
export function splitSeamedEdge({ pieces, seams }: Sewn, key: string, edge: string, share: number): Sewn & { parts: [string, string] } {
  const ends = new Map<string, [string, string, number]>();
  const queue: [string, string, number][] = [[key, edge, share]];
  // Every edge sewn to it, and to those.
  while (queue.length) {
    const next = queue.shift()!, id = next.slice(0, 2).join("/");
    if (ends.has(id)) continue;
    ends.set(id, next);
    for (const { a, b } of seams) for (const [one, other] of [[a, b], [b, a]]) if (one.join("/") === id) queue.push([other[0], other[1], share]);
  }
  const cutPieces = pieces.map((piece) => {
    const cuts = [...ends.values()].filter(([owner]) => owner === piece.key).map(([, name, at]) => {
      const loop = edgeLoopOf(piece.edges), e = piece.edges.findIndex((one) => one.name === name);
      return loop.starts[e] + loop.lengths[e] * (piece.edges[e].isBackwards ? 1 - at : at);
    });
    return splitPieceEdges(piece, cuts);
  });
  /** The parts of a divided edge in its own direction (they are numbered as the outline walks it). */
  const partsOf = (owner: string, name: string): [string, string] => {
    const isBackwards = pieces.find((piece) => piece.key === owner)!.edges.find((one) => one.name === name)!.isBackwards;
    return isBackwards ? [`${name}~1`, `${name}~0`] : [`${name}~0`, `${name}~1`];
  };
  return {
    pieces: cutPieces, parts: partsOf(key, edge),
    seams: seams.flatMap((seam): GarmentSeam[] => {
      if (!ends.has(seam.a.join("/"))) return [seam];
      const a = partsOf(...seam.a), b = partsOf(...seam.b);
      return [0, 1].map((k) => ({ ...seam, a: [seam.a[0], a[k]], b: [seam.b[0], b[k]] }));
    }),
  };
}
