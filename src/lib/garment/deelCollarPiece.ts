import { VIEWER } from "@/lib/constants";
import { collarEndsOf } from "@/lib/deel/collarEndsOf";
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
 * round the whole neckline: inner front's neck on the right, back neck, outer front's neck on the left. Its two front ends meet at
 * the centre front, held there as the knot button at the collar holds them (DT11 p.112 Fig. 2.1.27 Б): their straight parts are
 * sewn edge to edge, the rounded top corners stay free. DECISION(D-31, D-85), TODO(pattern-maker).
 */
export function deelCollarPiece(collar: DeelCollar, backNeckTop: number, neck: NeckEdges): { piece: GarmentPiece; seams: GarmentSeam[] } {
  const base = metres(collar.base), front = metres(collar.front);
  const topFront = front.at(-1)!, topBack = metres(collar.outline).at(-1)!;
  // The front end: straight up from the base to where the top corner's rounding starts, then the rounding.
  const { joined: end, corner } = collarEndsOf(front);
  // From the right front end round the back to the left front end; x > 0 is the wearer's left, as on the body panels.
  const wholeBase = [...reversed(mirrored(base)), ...base.slice(1)];
  const [inner, back, outer] = cutPolyline(wholeBase, [polylineLength(neck.inner), polylineLength(neck.back), polylineLength(neck.outer)]);
  const edges = [
    walkedEdge("neckInner", reversed(inner), true),
    walkedEdge("neckBack", back),
    walkedEdge("neckOuter", outer),
    walkedEdge("frontLeft", end),
    walkedEdge("cornerLeft", corner),
    walkedEdge("top", [topFront, topBack, { x: -topFront.x, y: topFront.y }]),
    walkedEdge("cornerRight", reversed(mirrored(corner))),
    walkedEdge("frontRight", mirrored(end), true),
  ];
  const piece: GarmentPiece = {
    key: "deelCollar", pieceId: "deelCollar", edges, finish: "band", hems: [], lines: [{ points: walkedOutline(edges), isCut: false }],
    placement: { round: "ring", turn: Math.PI, at: { x: 0, y: 0 }, y: VIEWER.neckY - backNeckTop, across: -1 },
  };
  const seams: GarmentSeam[] = [
    { a: ["deelCollar", "neckInner"], b: ["deelInnerFront", "neckRight"] },
    { a: ["deelCollar", "neckBack"], b: ["deelBack", "neck"] },
    { a: ["deelCollar", "neckOuter"], b: ["deelOuterFront", "neckLeft"] },
    // The knot button at the collar: both front ends, from the base up, sewn together (D-85).
    { a: ["deelCollar", "frontLeft"], b: ["deelCollar", "frontRight"] },
  ];
  return { piece, seams };
}
