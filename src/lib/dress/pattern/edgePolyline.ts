import { sampleCubic } from "@/lib/pattern/sampleCubic";
import type { DressPiece } from "@/types/dressPattern";
import type { Point } from "@/types/pattern";

/**
 * The seam line of one edge as a fine polyline, ordered from its top end (smaller y) so two paired edges are
 * measured from the same (waist/top) end. `reversed` says the order runs against the outline direction.
 */
export function edgePolyline(piece: DressPiece, edgeId: string): { points: Point[]; reversed: boolean } {
  const points: Point[] = [];
  let from = piece.start;
  for (const segment of piece.outline) {
    if (segment.edgeId === edgeId) {
      const samples = segment.kind === "line" ? [from, segment.to] : sampleCubic(from, segment.c1, segment.c2, segment.to, 32);
      points.push(...(points.length > 0 ? samples.slice(1) : samples));
    }
    from = segment.to;
  }
  const reversed = points.length > 1 && points[points.length - 1].y < points[0].y;
  return { points: reversed ? [...points].reverse() : points, reversed };
}
