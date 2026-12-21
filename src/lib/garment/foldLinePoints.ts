import { pointInPolygon } from "@/lib/dress/geometry/pointInPolygon";
import { resamplePolyline } from "@/lib/drape/resamplePolyline";
import { polylineLength } from "@/lib/pattern/polylineLength";
import { linePolyline } from "@/lib/sewing/linePolyline";
import type { GarmentPiece } from "@/types/garment";
import type { InternalLine } from "@/types/internalLines";
import type { Point } from "@/types/pattern";

/** How finely (cm) a line is sampled before the part outside the piece is cut away. */
const STEP_CM = 0.5;

/** How a piece's own frame (cm) lies on one cut piece: turned onto the grain about `start`, then each `mirrors` copy (−1 mirrored). */
export type PieceFrame = { start: Point; grainAngle: number; mirrors: (1 | -1)[] };

/** Fold points keep at least this far (m) from the seam outline, so a crease never lands on the boundary. */
const MARGIN = 0.001;

/** How far (m) `point` is from the closed polygon's outline. */
const distanceToOutline = (point: Point, outline: Point[]) => Math.min(...outline.map((a, i) => {
  const b = outline[(i + 1) % outline.length], dx = b.x - a.x, dy = b.y - a.y;
  const share = Math.min(1, Math.max(0, ((point.x - a.x) * dx + (point.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(point.x - a.x - share * dx, point.y - a.y - share * dy);
}));

/** The cut piece's seam outline (m) in walking order, from its edges as sewn. */
const outlineOf = ({ edges }: GarmentPiece) => edges.flatMap(({ points, isBackwards }) => (isBackwards ? points.slice().reverse() : points));

/**
 * An internal line (B4) as polylines on a cut piece (m, pattern coordinates), one per copy in `frame.mirrors` (a piece cut on the
 * fold opens to two halves, so a line on the half lies on both). Only the part inside the seam outline, 1 mm clear of it, is kept;
 * a copy with fewer than two points inside is left out.
 */
export function foldLinePoints(line: InternalLine, piece: GarmentPiece, frame: PieceFrame): Point[][] {
  const angle = (-frame.grainAngle * Math.PI) / 180, cos = Math.cos(angle), sin = Math.sin(angle);
  const drawn = linePolyline(line);
  // Sampled every 5 mm first, so a line running past the outline keeps the part inside, cut close to the edge.
  const onGrain = resamplePolyline(drawn, Math.max(1, Math.ceil(polylineLength(drawn) / STEP_CM))).map(({ x, y }) => {
    const dx = x - frame.start.x, dy = y - frame.start.y;
    return { x: frame.start.x + dx * cos - dy * sin, y: frame.start.y + dx * sin + dy * cos };
  });
  const outline = outlineOf(piece);
  return frame.mirrors
    .map((mirror) => onGrain.map(({ x, y }) => ({ x: (x * mirror) / 100, y: y / 100 })).filter((point) => pointInPolygon(point, outline) && distanceToOutline(point, outline) > MARGIN))
    .filter((points) => points.length >= 2);
}
