import type { PatternPiece, Point } from "@/types/pattern";
import { flattenOutline } from "./flattenOutline";
import { polylineLength } from "./polylineLength";

/** Distance (cm) from a point to the nearest edge of a closed polygon. */
function distanceToPolygon(p: Point, polygon: Point[]): number {
  return Math.min(...polygon.map((a, k) => {
    const b = polygon[(k + 1) % polygon.length], dx = b.x - a.x, dy = b.y - a.y;
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(p.x - a.x - dx * t, p.y - a.y - dy * t);
  }));
}

/** The point halfway along a polyline. */
function middleOf(points: Point[]): Point {
  let left = polylineLength(points) / 2;
  for (let k = 1; k < points.length; k++) {
    const a = points[k - 1], b = points[k], step = Math.hypot(b.x - a.x, b.y - a.y);
    if (step >= left && step > 0) return { x: a.x + ((b.x - a.x) * left) / step, y: a.y + ((b.y - a.y) * left) / step };
    left -= step;
  }
  return points[points.length - 1];
}

/**
 * The hem allowance (cm, to 0.1) printed on a piece: the one its draft states (`hemAllowance`, the deel's), else measured between its
 * hem's sewing line and its cut line halfway along the hem (hand edits included); null for a piece with no hem (a band, a strip, a collar).
 */
export function hemAllowanceOf(piece: Pick<PatternPiece, "start" | "outline" | "cutPoints" | "hemAllowance">): number | null {
  if (piece.hemAllowance !== undefined) return piece.hemAllowance;
  let at = piece.start;
  const widths: number[] = [];
  for (const segment of piece.outline) {
    if (segment.isHem) widths.push(distanceToPolygon(middleOf(flattenOutline(at, [segment]).points), piece.cutPoints));
    at = segment.to;
  }
  return widths.length ? Math.round(Math.max(...widths) * 10) / 10 : null;
}
