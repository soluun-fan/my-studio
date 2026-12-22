import type { PieceDraft, Point } from "@/types/pattern";
import { flattenOutline } from "./flattenOutline";

/** The points along a piece's outline segments tagged `edge`, in outline order, as one polyline (its first run of them). */
export function edgePolyline(piece: PieceDraft, edge: string): Point[] {
  let from = piece.start;
  const points: Point[] = [];
  for (const segment of piece.outline) {
    if (segment.edge === edge) points.push(...flattenOutline(from, [segment]).points.slice(points.length ? 1 : 0));
    else if (points.length) break;
    from = segment.to;
  }
  return points;
}
