import { VIEWER } from "@/lib/constants";
import { polylineLength } from "@/lib/pattern/polylineLength";
import type { DeelCollar } from "@/types/deel";
import type { GarmentPiece, GarmentSeam } from "@/types/garment";
import type { Point } from "@/types/pattern";
import { cutPolyline } from "./cutPolyline";
import { mirrored } from "./mirrored";
import { walkedEdge } from "./walkedEdge";
import { walkedOutline } from "./walkedOutline";

/** The neck edges the collar is sewn to, each from the shoulder fold towards the front centre (m). */
type NeckEdges = { inner: Point[]; back: Point[]; outer: Point[] };

const metres = (points: Point[]) => points.map(({ x, y }) => ({ x: x / 1000, y: y / 1000 }));
const reversed = <T>(points: T[]) => points.slice().reverse();

/**
 * The stand collar (босоо зах, `draftDeel`'s half opened out over its back fold), laid in a ring round the neck. Its base is sewn
 * round the whole neckline: inner front's neck on the right, back neck, outer front's neck on the left; it is open at the front.
 * DECISION(D-31), TODO(pattern-maker).
 */
export function deelCollarPiece(collar: DeelCollar, backNeckTop: number, neck: NeckEdges): { piece: GarmentPiece; seams: GarmentSeam[] } {
  const base = metres(collar.base), front = metres(collar.front);
  const topFront = front.at(-1)!, topBack = metres(collar.outline).at(-1)!;
  // From the right front end round the back to the left front end; x > 0 is the wearer's left, as on the body panels.
  const wholeBase = [...reversed(mirrored(base)), ...base.slice(1)];
  const [inner, back, outer] = cutPolyline(wholeBase, [polylineLength(neck.inner), polylineLength(neck.back), polylineLength(neck.outer)]);
  const edges = [
    walkedEdge("neckInner", reversed(inner), true),
    walkedEdge("neckBack", back),
    walkedEdge("neckOuter", outer),
    walkedEdge("frontLeft", front),
    walkedEdge("top", [topFront, topBack, { x: -topFront.x, y: topFront.y }]),
    walkedEdge("frontRight", reversed(mirrored(front))),
  ];
  const piece: GarmentPiece = {
    key: "deelCollar", pieceId: "deelCollar", edges, finish: "band", hems: [], lines: [{ points: walkedOutline(edges), isCut: false }],
    placement: { round: "ring", turn: Math.PI, at: { x: 0, y: 0 }, y: VIEWER.neckY - backNeckTop, across: -1 },
  };
  const seams: GarmentSeam[] = [
    { a: ["deelCollar", "neckInner"], b: ["deelInnerFront", "neckRight"] },
    { a: ["deelCollar", "neckBack"], b: ["deelBack", "neck"] },
    { a: ["deelCollar", "neckOuter"], b: ["deelOuterFront", "neckLeft"] },
  ];
  return { piece, seams };
}
