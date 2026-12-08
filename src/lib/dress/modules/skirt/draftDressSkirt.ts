import { cm } from "@/lib/dress/geometry/cm";
import { edgeLength } from "@/lib/dress/pattern/edgeLength";
import type { DressPiece, EdgeKind } from "@/types/dressPattern";
import type { Point } from "@/types/pattern";
import { dressSkirtPiece, type DressSkirtFrame } from "./dressSkirtPiece";

type DraftDressSkirtInput = {
  frame: DressSkirtFrame;
  bodiceBack: DressPiece;
  bodiceFront: DressPiece;
  /** Bodice side-waist points (13 and 14 sit below them). */
  backSideWaist: Point;
  frontSideWaist: Point;
  backDartX: number;
  frontDartX: number;
  fitted: boolean;
  centreBackEdge: EdgeKind;
  sideEdge: EdgeKind;
};

/** Hem allowance for a straight dress skirt (adaptations.md §5 "straight skirt 4"; D-13). */
const HEM_MM = cm(4);
const ITERATIONS = 8;

/**
 * ALD p.30 two-piece dress skirt (skirt-and-dress.md §3 steps 2–7). Close fitting: two back darts 1.75 wide,
 * 14 and 12 long, 2 cm either side of the bodice dart line (D-8); one front dart 2 wide, 10 long; front side
 * point moved 2.5 in. Easy fitting: no darts.
 * DECISION(D-10) TODO(pattern-maker): the side-waist x is trued until the skirt waist (darts closed) equals the
 * bodice waist, and the front side-waist y until both skirt side seams are equal.
 */
export function draftDressSkirt(input: DraftDressSkirtInput): { back: DressPiece; front: DressPiece } {
  const raise = cm(1.25); // 13/14 sit 1.25 above the waist line
  const backDarts = input.fitted
    ? [
        { id: "skirt_back_cb" as const, x: input.backDartX - cm(2), width: cm(1.75), length: cm(14) },
        { id: "skirt_back_side" as const, x: input.backDartX + cm(2), width: cm(1.75), length: cm(12) },
      ]
    : [];
  const frontDarts = input.fitted
    ? [{ id: "skirt_front" as const, x: input.frontDartX, width: cm(2), length: cm(10) }]
    : [];

  let back13 = { x: input.backSideWaist.x, y: input.frame.cbWaist.y - raise };
  let front15 = { x: input.frontSideWaist.x + (input.fitted ? cm(2.5) : 0), y: input.frame.cfWaist.y - raise };
  const backTarget = edgeLength(input.bodiceBack, "bodice_back.waist");
  const frontTarget = edgeLength(input.bodiceFront, "bodice_front.waist");
  const common = { frame: input.frame, sideEdge: input.sideEdge, hemAllowance: HEM_MM };
  const build = () => ({
    back: dressSkirtPiece({ ...common, side: "back", sideWaist: back13, darts: backDarts, centreEdge: input.centreBackEdge }),
    front: dressSkirtPiece({ ...common, side: "front", sideWaist: front15, darts: frontDarts, centreEdge: "fold" }),
  });

  let pieces = build();
  for (let i = 0; i < ITERATIONS; i++) {
    const backExtra = edgeLength(pieces.back, "skirt_back.waist") - backTarget;
    const frontExtra = edgeLength(pieces.front, "skirt_front.waist") - frontTarget;
    const sideExtra = edgeLength(pieces.front, "skirt_front.side") - edgeLength(pieces.back, "skirt_back.side");
    back13 = { x: back13.x - backExtra, y: back13.y };
    front15 = { x: front15.x + frontExtra, y: front15.y + sideExtra };
    pieces = build();
  }
  return pieces;
}
