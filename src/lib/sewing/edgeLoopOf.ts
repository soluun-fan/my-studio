import { polylineLength } from "@/lib/pattern/polylineLength";
import type { PieceEdge } from "@/types/garment";
import type { Point } from "@/types/pattern";

/** A cut piece's outline walked once round (m): where each edge starts along it, and how to find a point on it. */
export type EdgeLoop = {
  total: number;
  /** Distance round the loop at which each edge starts, in the order the outline walks them. */
  starts: number[];
  lengths: number[];
  /** Each edge's points in walking order (an edge sewn backwards is walked from its end). */
  walked: Point[][];
  /** The place round the loop nearest `point`, and how far (m) the point lies off the outline. */
  locate: (point: Point) => { position: number; distance: number };
  /** The edge a place round the loop falls on. */
  edgeAt: (position: number) => number;
};

/** Distance from `point` to the segment `a`–`b`, and how far along it (m) its nearest point lies. */
function nearest(point: Point, a: Point, b: Point) {
  const dx = b.x - a.x, dy = b.y - a.y, length = Math.hypot(dx, dy);
  const t = length > 0 ? Math.min(1, Math.max(0, ((point.x - a.x) * dx + (point.y - a.y) * dy) / (length * length))) : 0;
  return { distance: Math.hypot(a.x + dx * t - point.x, a.y + dy * t - point.y), along: t * length };
}

/** The loop of a cut piece's edges (`GarmentPiece.edges`, whose order is the outline's). */
export function edgeLoopOf(edges: readonly PieceEdge[]): EdgeLoop {
  const walked = edges.map(({ points, isBackwards }) => (isBackwards ? points.slice().reverse() : points));
  const lengths = walked.map(polylineLength);
  const starts = lengths.map((_, k) => lengths.slice(0, k).reduce((sum, length) => sum + length, 0));
  const total = lengths.reduce((sum, length) => sum + length, 0);
  const wrap = (position: number) => ((position % total) + total) % total;
  return {
    total, starts, lengths, walked,
    locate: (point) => {
      let best = { position: 0, distance: Infinity };
      walked.forEach((points, e) => {
        let along = starts[e];
        for (let i = 1; i < points.length; i++) {
          const found = nearest(point, points[i - 1], points[i]);
          if (found.distance < best.distance) best = { position: along + found.along, distance: found.distance };
          along += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
        }
      });
      return { position: wrap(best.position), distance: best.distance };
    },
    edgeAt: (position) => {
      const at = wrap(position);
      const found = starts.findIndex((start, e) => at >= start && at < start + lengths[e]);
      return found < 0 ? edges.length - 1 : found;
    },
  };
}
