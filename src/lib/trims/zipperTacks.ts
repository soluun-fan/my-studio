import { pieceTacks } from "@/lib/garment/pieceTacks";
import type { CutGarment } from "@/lib/garment/cutGarment";
import { spanPoints } from "@/lib/sewing/spanPoints";
import type { GarmentDesign } from "@/types/garment";
import type { PieceContacts, TackChain } from "@/types/layers";
import type { DraftedPattern, Point } from "@/types/pattern";
import type { Zipper } from "@/types/zipper";

const lengthOf = (points: Point[]) => points.slice(1).reduce((sum, point, i) => sum + Math.hypot(point.x - points[i].x, point.y - points[i].y), 0);

/** The point a share (0 … 1) of the way along a polyline. */
function pointAt(points: Point[], share: number): Point {
  let left = share * lengthOf(points);
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]], step = Math.hypot(b.x - a.x, b.y - a.y);
    if (left <= step && step > 0) return { x: a.x + ((b.x - a.x) * left) / step, y: a.y + ((b.y - a.y) * left) / step };
    left -= step;
  }
  return points[points.length - 1];
}

/**
 * The zippers' tacks (G2): along the closed share of each zipper, a tack about every particle spacing from tape `a` to the point as
 * far along tape `b`, held fast, so the zipped part of the two sides is held together as one seam; the open part hangs free. The
 * ends are found as D8's tacks are (`pieceTacks`: nearest cut, or mirrored point). Undefined when nothing is zipped.
 */
export function zipperTacks(design: GarmentDesign, cut: CutGarment, positions: Float64Array, pattern: DraftedPattern, zippers: Zipper[]): TackChain | undefined {
  const contacts: PieceContacts = {};
  const sideOf = (side: Zipper["a"]) => {
    const drawn = pattern.pieces.find(({ id }) => id === side.piece);
    return drawn ? spanPoints(drawn.start, drawn.outline, side) : [];
  };
  for (const zipper of zippers) {
    const a = sideOf(zipper.a), b = sideOf(zipper.b);
    if (a.length < 2 || b.length < 2 || zipper.closed <= 0) continue;
    // One tooth pair about every particle spacing (cm) along the closed part of the longer tape.
    const closedCm = zipper.closed * Math.max(lengthOf(a), lengthOf(b));
    const count = Math.max(2, Math.round(closedCm / (cut.spacing * 100)) + 1);
    const contact = (contacts[zipper.a.piece] ??= {});
    for (let k = 0; k < count; k++) {
      const share = (zipper.closed * k) / (count - 1);
      (contact.tacks ??= []).push({ at: pointAt(a, share), to: { piece: zipper.b.piece, at: pointAt(b, share) }, strength: 1 });
    }
  }
  return Object.keys(contacts).length ? pieceTacks(design, cut, positions, contacts) : undefined;
}
