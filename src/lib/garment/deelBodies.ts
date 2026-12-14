import { VIEWER } from "@/lib/constants";
import type { GarmentPiece, PieceEdge } from "@/types/garment";
import type { DeelQuarter } from "./deelQuarter";
import { mirrored } from "./mirrored";
import { walkedEdge } from "./walkedEdge";
import { walkedOutline } from "./walkedOutline";

const reversed = <T>(points: T[]) => points.slice().reverse();

/** The block's body part on one side, down from the shoulder to the hem: the same names on every panel, so they sew together. */
const leftEdges = (q: DeelQuarter): PieceEdge[] => [
  walkedEdge("shoulderLeft", q.shoulder),
  walkedEdge("armLeft", q.arm),
  walkedEdge("underarmLeft", q.underarm),
  walkedEdge("sideLeft", q.side),
];
/** The other side, walked back up from the hem to the shoulder. */
const rightEdges = (q: DeelQuarter): PieceEdge[] => [
  walkedEdge("sideRight", mirrored(q.side), true),
  walkedEdge("underarmRight", mirrored(q.underarm), true),
  walkedEdge("armRight", mirrored(q.arm), true),
  walkedEdge("shoulderRight", mirrored(q.shoulder), true),
];
const wholeHem = (q: DeelQuarter) => walkedEdge("hem", [...q.hem, ...reversed(mirrored(q.hem)).slice(1)]);

const piece = (key: GarmentPiece["key"], pieceId: GarmentPiece["pieceId"], edges: PieceEdge[], turn: number, layer?: number): GarmentPiece => ({
  key, pieceId, edges, finish: "fabric", hems: ["hem"], lines: [{ points: walkedOutline(edges), isCut: false }],
  placement: { round: "trunk", turn, at: { x: 0, y: 0 }, y: VIEWER.neckY, across: turn === 0 ? 1 : -1, ...(layer === undefined ? {} : { layer }) },
});

/**
 * The deel's three body panels (m; x > 0 is the wearer's left). Back: both halves, back neck. Outer front (их энгэр): the left
 * half whole and, on the right, what lies left of the opening F → З → З1 → C2; it laps over the inner front, so it starts one
 * layer out. Inner front (бага энгэр): the right half, the same front neck. DECISION(D-30), TODO(pattern-maker).
 */
export function deelBodies(q: DeelQuarter): GarmentPiece[] {
  const back = [walkedEdge("neck", [...reversed(mirrored(q.neckBack)), ...q.neckBack.slice(1)]), ...leftEdges(q), wholeHem(q), ...rightEdges(q)];
  const outer = [
    walkedEdge("neckLeft", q.neckFront, true),
    ...leftEdges(q),
    wholeHem(q),
    rightEdges(q)[0],
    walkedEdge("engerLow", mirrored(q.engerLow), true),
    walkedEdge("button", mirrored(q.button), true),
    walkedEdge("engerTop", mirrored(q.engerTop), true),
    walkedEdge("engerCentre", mirrored(q.engerCentre), true),
    walkedEdge("neckTab", mirrored(q.neckTab), true),
  ];
  const inner = [
    walkedEdge("neckTab", mirrored(q.neckTab)),
    walkedEdge("centre", mirrored(q.centreInner)),
    walkedEdge("hem", reversed(mirrored(q.hem))),
    ...rightEdges(q),
    walkedEdge("neckRight", mirrored(q.neckFront)),
  ];
  return [
    piece("deelBack", "deelBack", back, Math.PI),
    piece("deelOuterFront", "deelOuterFront", outer, 0, 1),
    piece("deelInnerFront", "deelInnerFront", inner, 0, 0),
  ];
}
