import type { BodiceBlock, Neckline, OutlineSegment, Point } from "@/types/pattern";
import { armholeCurve } from "./armholeCurve";

/** Corner radius (cm) of the square neckline (ALD adaptations §3). */
const SQUARE_CORNER = 0.5;
/** How far (cm) inside the neck point the square neckline's side runs down, so it leans like the book's "vertical-ish" side. */
const SQUARE_LEAN = 1;

/**
 * A half bodice's neckline, from the centre front (or back) neck to the neck point, all tagged `neck`. An open neckline
 * (`block.neckOpen`) moves the neck point along the shoulder toward its tip, the same on front and back so the shoulder seams
 * still match. Crew: the block curve; V: straight; scoop: a curve squared at the centre; square: across, then up to the
 * shoulder; boat: a shallow, wide curve (ALD adaptations §3).
 */
export function draftNeckSegments(block: BodiceBlock, side: "front" | "back", neckline: Neckline): { neckPoint: Point; segments: OutlineSegment[] } {
  const isFront = side === "front";
  const depth = isFront ? block.frontNeckDepth : block.backNeckDepth;
  const { tip } = armholeCurve(block, side);
  const along = block.neckOpen / Math.hypot(tip.x - block.neckWidth, tip.y);
  const neckPoint: Point = { x: block.neckWidth + (tip.x - block.neckWidth) * along, y: tip.y * along };
  const { x, y } = neckPoint;
  const shape = isFront ? neckline : neckline === "vneck" ? "crew" : neckline;

  if (shape === "vneck") return { neckPoint, segments: [{ kind: "line", to: neckPoint, edge: "neck" }] };
  if (shape === "square") {
    const cornerX = x - SQUARE_LEAN;
    return {
      neckPoint,
      segments: [
        { kind: "line", to: { x: cornerX - SQUARE_CORNER, y: depth }, edge: "neck" },
        { kind: "cubic", c1: { x: cornerX - SQUARE_CORNER / 2, y: depth }, c2: { x: cornerX, y: depth - SQUARE_CORNER / 2 }, to: { x: cornerX, y: depth - SQUARE_CORNER }, edge: "neck" },
        { kind: "line", to: neckPoint, edge: "neck" },
      ],
    };
  }
  // Crew and the open curves: from the centre, square to the fold, rising to the neck point.
  const curve = { crew: [0.55, 0.97, 0.45], scoop: [0.7, 1, 0.35], boat: [0.75, 0.9, 0.7] }[shape === "offShoulder" ? "crew" : shape];
  return {
    neckPoint,
    segments: [{ kind: "cubic", c1: { x: x * curve[0], y: depth }, c2: { x: x * curve[1], y: y + (depth - y) * curve[2] }, to: neckPoint, edge: "neck" }],
  };
}
