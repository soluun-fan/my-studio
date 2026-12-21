import { VIEWER } from "@/lib/constants";
import { flattenOutline } from "@/lib/pattern/flattenOutline";
import { offsetPolygon } from "@/lib/pattern/offsetPolygon";
import type { FreePiece } from "@/types/freePiece";
import type { GarmentPiece } from "@/types/garment";
import type { OutlineSegment, Point } from "@/types/pattern";
import type { Seam } from "@/types/sewing";
import { flatLines } from "./flatLines";
import { freeRingOrder } from "./freeRingOrder";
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
 * The pieces drawn by hand as cut pieces of the garment (a pair cut twice, the second mirrored), laid flat side by side round the
 * front of the body, one layer out from the drafted pieces, their tops at the neck. Sewn pieces lie in the order their seams join
 * them (`freeRingOrder`) and are listed so, the centre front on the body's front line, whatever order they were drawn in; unsewn, nothing holds
 * them: they slide off and fall, as unsewn pieces do in CLO.
 */
export function freeGarmentPieces(freePieces: readonly FreePiece[], seams: readonly Seam[] = []): GarmentPiece[] {
  const pieces = freePieces.flatMap((free) => (free.cut === "pair"
    ? [cutPiece(free, free.id, false), cutPiece(free, `${free.id}-pair`, true)]
    : [cutPiece(free, free.id, false)]));
  const bounds = pieces.map(({ edges }) => {
    const points = edges.flatMap((edge) => edge.points), xs = points.map(({ x }) => x);
    return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...points.map(({ y }) => y)) };
  });
  const widths = bounds.map(({ left, right }) => right - left);
  const { order, front } = freeRingOrder(pieces, freePieces, seams, widths);
  const total = widths.reduce((sum, width) => sum + width, 0) + APART * (pieces.length - 1);
  // The centre front (between two pieces) on the body's front line; with none found, the whole row centred there.
  let from = front === null ? -total / 2 : -order.slice(0, front).reduce((sum, k) => sum + widths[k] + APART, 0) + (front ? APART / 2 : 0);
  const ats = new Map<number, Point>();
  for (const k of order) {
    // The piece's left edge goes to `from` round the front: `at` is the pattern point placed on the body's front line.
    ats.set(k, { x: bounds[k].left - from, y: bounds[k].top });
    from += widths[k] + APART;
  }
  // Listed in that order too, so the cloth (its points' order, which the solver follows) is the same whatever order they were drawn in.
  return order.map((k) => ({ ...pieces[k], placement: { ...pieces[k].placement, at: ats.get(k)! } }));
}
