import { outlineSegments } from "@/lib/pattern/outlineSegments";
import { polylineLength } from "@/lib/pattern/polylineLength";
import { segmentPolyline } from "@/lib/sewing/segmentPolyline";
import type { FreePieceId } from "@/types/freePiece";
import type { PieceContact } from "@/types/layers";
import type { PickedSegment } from "@/types/outlineEdits";
import type { DraftedPattern, GarmentSpec, Point } from "@/types/pattern";
import { withTie } from "./withTie";

/** The tie's width (cm), as `withTie` cuts it. */
const TIE_WIDTH_CM = 2;
/** Bodice pieces, whose sewn edges are side seams: the tie starts at the side (C6), so its tacks pick the nearer seam. */
const BODICE = new Set<string>(["front", "back"]);

/** The point a share (0 … 1) of the way along a polyline. */
function pointAt(points: Point[], share: number): Point {
  let left = share * polylineLength(points);
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]], step = Math.hypot(b.x - a.x, b.y - a.y);
    if (left <= step && step > 0) return { x: a.x + ((b.x - a.x) * left) / step, y: a.y + ((b.y - a.y) * left) / step };
    left -= step;
  }
  return points[points.length - 1];
}

/**
 * A tie on an edge that is sewn already (CLO lets a tie join a seam as a third layer): the strip `withTie` adds, without the seam
 * the drape would leave out (an edge takes one seam), its top end tacked fast instead (D8 tacks: both corners and the middle) to
 * the middle of the edge, walked the other way as a seam would join them. It lies one layer out (D3), on top of the garment, and
 * on a bodice starts at the side, where its seam is: laid in front, its tacks would drag it through the cloth. The tacks and the
 * layer live beside the spec, in the tie's contact. Undefined where `withTie` refuses.
 */
export function withTackedTie(spec: GarmentSpec, pattern: DraftedPattern, edge: PickedSegment, at: Point, name: string): { spec: GarmentSpec; piece: FreePieceId; contact: PieceContact } | undefined {
  const tied = withTie(spec, pattern, edge, at, name);
  const piece = pattern.pieces.find(({ id }) => id === edge.piece);
  const segment = piece && outlineSegments(piece)[edge.index];
  if (!tied || !segment) return undefined;
  const line = segmentPolyline(segment.from, segment.segment), half = TIE_WIDTH_CM / 2 / polylineLength(line);
  const tie = tied.freePieces!.at(-1)!;
  const tacks = [0, 0.5, 1].map((across) => ({
    at: { x: at.x + TIE_WIDTH_CM * (1 - across), y: at.y },
    to: { piece: edge.piece, at: pointAt(line, 0.5 - half + 2 * half * across) },
    strength: 1,
  }));
  const arrangement = BODICE.has(edge.piece) ? { ...tied.arrangement, [tie.id]: "trunk.left.waist" as const } : tied.arrangement;
  return { spec: { ...tied, seams: spec.seams, arrangement }, piece: tie.id, contact: { layer: 1, tacks } };
}
