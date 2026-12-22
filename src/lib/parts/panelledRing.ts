import type { GarmentPiece, GarmentSeam } from "@/types/garment";
import type { RingEdge } from "./partRingEdges";
import { splitSeamedEdge } from "./splitSeamedEdge";

/** A panel's join this close (m) to a seam of the garment is moved onto it, so no sliver of an edge is cut off. */
const SNAP_M = 0.03;

/**
 * A ring's edges shared out to `panels` equal panels: an edge a join falls on is divided there (`splitSeamedEdge`), so each panel is sewn to
 * whole edges. The garment comes back with its divided edges, and the edges of each panel in walking order.
 */
export function panelledRing(sewn: { pieces: GarmentPiece[]; seams: GarmentSeam[] }, edges: readonly RingEdge[], panels: number): { pieces: GarmentPiece[]; seams: GarmentSeam[]; groups: RingEdge[][] } {
  const total = edges.reduce((sum, { length }) => sum + length, 0);
  let { pieces, seams } = sewn;
  const groups: RingEdge[][] = [[]], left = edges.slice();
  let walked = 0;
  while (left.length) {
    const edge = left.shift()!, join = (groups.length / panels) * total, end = walked + edge.length;
    if (groups.length === panels || end < join - SNAP_M) { groups.at(-1)!.push(edge); walked = end; continue; }
    if (end <= join + SNAP_M || join - walked < SNAP_M) {
      // The join lies on the seam at this edge's end (or, just past it, at its start).
      if (end <= join + SNAP_M) { groups.at(-1)!.push(edge); walked = end; } else left.unshift(edge);
      if (left.length) groups.push([]);
      continue;
    }
    const share = (join - walked) / edge.length;
    const split = splitSeamedEdge({ pieces, seams }, edge.piece, edge.edge, edge.isAgainst ? 1 - share : share);
    pieces = split.pieces; seams = split.seams;
    const [first, second] = edge.isAgainst ? [split.parts[1], split.parts[0]] : split.parts;
    groups.at(-1)!.push({ ...edge, edge: first, length: edge.length * share });
    left.unshift({ ...edge, edge: second, length: edge.length * (1 - share) });
    walked = join;
    groups.push([]);
  }
  return { pieces, seams, groups };
}
