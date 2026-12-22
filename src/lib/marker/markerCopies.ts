import type { ClothPieceId } from "@/types/freePiece";
import type { MarkerOptions } from "@/types/marker";
import type { PatternPiece, Point } from "@/types/pattern";
import { foldLinesOf } from "@/lib/pattern/foldLinesOf";

/** A piece copy to lay: its cut line(s) turned so the grain runs along the fabric (+x) and scaled for shrinkage. */
export type MarkerCopy = { pieceId: ClothPieceId; copy: number; mirrored: boolean; unfolded: boolean; polygons: Point[][]; area: number };

const areaOf = (points: Point[]) => Math.abs(points.reduce((sum, p, k) => { const q = points[(k + 1) % points.length]; return sum + p.x * q.y - q.x * p.y; }, 0)) / 2;

/** Reflection of a point in the line through a and b. */
function reflect(p: Point, a: Point, b: Point): Point {
  const dx = b.x - a.x, dy = b.y - a.y, t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1);
  const foot = { x: a.x + dx * t, y: a.y + dy * t };
  return { x: 2 * foot.x - p.x, y: 2 * foot.y - p.y };
}

/**
 * The copies of each piece a single-ply marker cuts (plan I5): a pair twice, the second mirrored; a piece cut on the fold
 * once, opened out over each of its folds (its cut line and its mirror images); a single piece once, or `copies` times. Each is turned so its grain line
 * runs along the fabric and enlarged by the shrinkage: 1 / (1 − s) along the grain, the same across with the width's.
 */
export function markerCopies(pieces: PatternPiece[], { shrinkLength = 0, shrinkWidth = 0 }: MarkerOptions): MarkerCopy[] {
  const along = 1 / (1 - shrinkLength), across = 1 / (1 - shrinkWidth);
  return pieces.flatMap((piece) => {
    const { from, to } = piece.grainline;
    const angle = Math.atan2(to.y - from.y, to.x - from.x), cos = Math.cos(-angle), sin = Math.sin(-angle);
    const place = (p: Point): Point => ({ x: (p.x * cos - p.y * sin) * along, y: (p.x * sin + p.y * cos) * across });
    // A piece cut on the fold is opened out over every fold it has: the deel's quarter over its centre and its shoulder (D-43).
    const folds = piece.cut === "fold" ? foldLinesOf(piece) : [];
    const polygons = folds.reduce((open, fold) => [...open, ...open.map((polygon) => [...polygon].reverse().map((p) => reflect(p, fold.from, fold.to)))], [piece.cutPoints]);
    const unfolded = folds.length > 0;
    const shaped = polygons.map((polygon) => polygon.map(place));
    const area = shaped.reduce((sum, polygon) => sum + areaOf(polygon), 0);
    const one: MarkerCopy = { pieceId: piece.id, copy: 1, mirrored: false, unfolded, polygons: shaped, area };
    if (piece.copies) return Array.from({ length: piece.copies }, (_, k) => ({ ...one, copy: k + 1 }));
    if (piece.cut !== "pair") return [one];
    // The other of the pair is its mirror image: mirrored across the grain, so the grain still runs along the fabric.
    const mirror = shaped.map((polygon) => [...polygon].reverse().map((p) => ({ x: p.x, y: -p.y })));
    return [one, { ...one, copy: 2, mirrored: true, polygons: mirror }];
  });
}
