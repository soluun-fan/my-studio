import { cutPolyline } from "@/lib/garment/cutPolyline";
import type { GarmentPiece, PieceEdge } from "@/types/garment";
import { edgeLoopOf } from "./edgeLoopOf";

/** Cuts closer than this (m) to an edge's end, or to each other, are taken as the same place. */
const SAME_PLACE_M = 0.0015;

/**
 * A cut piece with its edges divided at the given places round its outline (m, as `edgeLoopOf` measures), so a seam may begin
 * or end anywhere. A divided edge's parts are named `<edge>~0`, `<edge>~1` … in walking order and keep its direction; a hemmed
 * edge's parts stay hemmed.
 */
export function splitPieceEdges(piece: GarmentPiece, cuts: readonly number[]): GarmentPiece {
  if (!cuts.length) return piece;
  const loop = edgeLoopOf(piece.edges);
  const hems = new Set(piece.hems);
  const edges = piece.edges.flatMap((edge, e): PieceEdge[] => {
    const start = loop.starts[e], length = loop.lengths[e];
    const inside = [...new Set(cuts.map((cut) => ((cut % loop.total) + loop.total) % loop.total))]
      .filter((cut) => cut > start + SAME_PLACE_M && cut < start + length - SAME_PLACE_M)
      .sort((a, b) => a - b)
      .filter((cut, k, sorted) => k === 0 || cut - sorted[k - 1] > SAME_PLACE_M);
    if (!inside.length) return [edge];
    const marks = [start, ...inside, start + length];
    const parts = cutPolyline(loop.walked[e], marks.slice(1).map((mark, k) => mark - marks[k]));
    if (hems.has(edge.name)) {
      hems.delete(edge.name);
      parts.forEach((_, k) => hems.add(`${edge.name}~${k}`));
    }
    return parts.map((points, k) => ({ name: `${edge.name}~${k}`, points: edge.isBackwards ? points.slice().reverse() : points, isBackwards: edge.isBackwards }));
  });
  return { ...piece, edges, hems: [...hems] };
}
