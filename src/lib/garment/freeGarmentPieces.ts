import { VIEWER } from "@/lib/constants";
import { flattenOutline } from "@/lib/pattern/flattenOutline";
import { offsetPolygon } from "@/lib/pattern/offsetPolygon";
import type { FreePiece } from "@/types/freePiece";
import type { GarmentPiece } from "@/types/garment";
import type { OutlineSegment, Point } from "@/types/pattern";
import { flatLines } from "./flatLines";
import { pieceEdges } from "./pieceEdges";

/** Room (m) between pieces laid side by side in front of the body. */
const APART = 0.03;

/** Turns a point `degrees` about `centre`: rotating a curve's control points turns the curve exactly. */
const turned = (point: Point, centre: Point, degrees: number): Point => {
  const angle = (degrees * Math.PI) / 180, cos = Math.cos(angle), sin = Math.sin(angle);
  const x = point.x - centre.x, y = point.y - centre.y;
  return { x: centre.x + x * cos - y * sin, y: centre.y + x * sin + y * cos };
};

/** The outline turned so the piece's grain line runs down pattern y, along which the solver lays the warp. */
function onGrain({ start, outline, grainAngle }: FreePiece): { start: Point; outline: OutlineSegment[] } {
  if (!grainAngle) return { start, outline };
  const turn = (point: Point) => turned(point, start, -grainAngle);
  return {
    start,
    outline: outline.map((segment) => (segment.kind === "line"
      ? { ...segment, to: turn(segment.to) }
      : { ...segment, c1: turn(segment.c1), c2: turn(segment.c2), to: turn(segment.to) })),
  };
}

/** One cut piece of a free piece: each outline segment an edge of its own (`s1`, `s2` …), for seams to name. */
function cutPiece(free: FreePiece, key: string, isMirrored: boolean): GarmentPiece {
  const { start, outline } = onGrain(free);
  const { points } = flattenOutline(start, outline);
  const shape = { start, outline, notches: [], cut: "single" as const, cutPoints: offsetPolygon(points, points.map(() => free.allowance)) };
  const edges = pieceEdges(shape, outline.map((_, k) => ({ name: `s${k + 1}` })), isMirrored);
  return {
    key, pieceId: free.id, edges, finish: "fabric", hems: [], lines: flatLines(shape, isMirrored),
    placement: { round: "trunk", turn: 0, at: { x: 0, y: 0 }, y: VIEWER.neckY, across: 1, layer: 1 },
  };
}

/**
 * The pieces drawn by hand as cut pieces of the garment (a pair cut twice, the second mirrored), laid flat side by side in front
 * of the body, one layer out from the drafted pieces, their tops at the neck. Until seams join them nothing holds them: they
 * slide off and fall, as unsewn pieces do in CLO.
 */
export function freeGarmentPieces(freePieces: readonly FreePiece[]): GarmentPiece[] {
  const pieces = freePieces.flatMap((free) => (free.cut === "pair"
    ? [cutPiece(free, free.id, false), cutPiece(free, `${free.id}-pair`, true)]
    : [cutPiece(free, free.id, false)]));
  const bounds = pieces.map(({ edges }) => {
    const points = edges.flatMap((edge) => edge.points), xs = points.map(({ x }) => x);
    return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...points.map(({ y }) => y)) };
  });
  const total = bounds.reduce((sum, { left, right }) => sum + right - left, 0) + APART * (pieces.length - 1);
  let from = -total / 2;
  return pieces.map((piece, k) => {
    const { left, right, top } = bounds[k];
    // The piece's left edge goes to `from` round the front: `at` is the pattern point placed on the body's front line.
    const at = { x: left - from, y: top };
    from += right - left + APART;
    return { ...piece, placement: { ...piece.placement, at } };
  });
}
