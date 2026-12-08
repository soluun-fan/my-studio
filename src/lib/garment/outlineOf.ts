import type { PanelOutline } from "@/types/drape";
import type { GarmentPiece } from "@/types/garment";
import { resamplePolyline } from "@/lib/drape/resamplePolyline";
import type { Point } from "@/types/pattern";

/** A piece's closed outline sampled for meshing: `segments(edge name)` steps along each edge. */
export function outlineOf(piece: GarmentPiece, segments: (edge: string) => number): PanelOutline {
  const boundary: Point[] = [];
  const edges: Record<string, number[]> = {};
  piece.edges.forEach((edge, e) => {
    const sampled = resamplePolyline(edge.points, segments(edge.name));
    const walked = edge.isBackwards ? sampled.slice().reverse() : sampled;
    const indices = walked.map((point, k) => {
      if (k === 0 && boundary.length) return boundary.length - 1;
      if (e === piece.edges.length - 1 && k === walked.length - 1) return 0;
      return boundary.push(point) - 1;
    });
    edges[edge.name] = edge.isBackwards ? indices.reverse() : indices;
  });
  return { key: piece.key, boundary, edges };
}
