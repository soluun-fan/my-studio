import type { PanelOutline } from "@/types/drape";
import type { GarmentPiece } from "@/types/garment";
import { constructionLines } from "./constructionLines";

/** Adds sampled dart and crease lines without cutting away their intake or changing the exterior boundary. */
export function constructionOutline(piece: GarmentPiece, outline: PanelOutline, spacing: number): PanelOutline {
  const lines = constructionLines(piece, spacing);
  if (!lines.length) return outline;
  const points = outline.boundary.slice();
  const edges = { ...outline.edges };
  const segments: [number, number][] = [];
  for (const line of lines) {
    const indices = line.points.map((point) => {
      const existing = points.findIndex((other) => Math.hypot(point.x - other.x, point.y - other.y) < 1e-9);
      return existing >= 0 ? existing : points.push(point) - 1;
    });
    edges[line.name] = indices;
    indices.slice(1).forEach((b, k) => { if (indices[k] !== b) segments.push([indices[k], b]); });
  }
  return { ...outline, edges, internal: { points: points.slice(outline.boundary.length), segments } };
}
