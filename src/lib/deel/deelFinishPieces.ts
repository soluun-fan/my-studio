import { draftBiasStrip } from "@/lib/pattern/draftBiasStrip";
import { draftFacing } from "@/lib/pattern/draftFacing";
import { finishPiece } from "@/lib/pattern/finishPiece";
import { polylineLength } from "@/lib/pattern/polylineLength";
import type { DeelDraft } from "@/types/deel";
import type { PatternPiece, PieceId, Point } from "@/types/pattern";

/** Edging (эмжээр) cut width, cm: 0.5 sewn onto the cloth + 0.5 showing + 1 sewn with the facing (DT11 p.110). */
const EDGING_CM = 0.5 + 0.5 + 1;
/** Facing (хажлага) width, cm: DT9 p.27 gives 6–8; the middle of the range (D-33's rule). */
const FACING_CM = 7;
/** DECISION(D-74): each edging strip is cut 2 cm longer, its two ends turned in 1 cm where they meet. TODO(pattern-maker). */
const ENDS_CM = 2;
/** The facings' allowance, cm: the deel's seam allowance (`DEEL_PATTERN_SETTINGS`, DT9 p.31 sews 1 cm in). */
const FACING_ALLOWANCE_CM = 1;

const cm = ({ x, y }: Point): Point => ({ x: x / 10, y: y / 10 });
const mirror = ({ x, y }: Point): Point => ({ x: -x, y });
const same = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y) < 1e-6;
const strip = (id: PieceId, lengthCm: number) => finishPiece(draftBiasStrip(id, lengthCm + ENDS_CM, EDGING_CM), 0);

/**
 * The deel's edgings and facings (D-74, DT11 p.110–112; DT9 p.27), as pattern pieces: the collar, the opening (энгэр), the hem and,
 * unless the цомбон cuff finishes them, the sleeve ends are edged with a bias strip and backed by a facing cut to their shape, as
 * DT11 p.112 lists the dan deel's pieces (sleeve facings 2, the энгэр's facing 1, back and front hem facings 2, the inner front's
 * hem facing 1). The collar is backed by its own inner collar, so it gets no facing. Pure; the draft in mm, the pieces in cm.
 */
export function deelFinishPieces(draft: DeelDraft, hasCuff: boolean): PatternPiece[] {
  const { B, H, A2, D } = draft.points;
  const from = draft.outline.findIndex((p) => same(p, B)), to = draft.outline.findIndex((p) => same(p, H));
  const hem = draft.outline.slice(from, to + 1).map(cm); // B → H, the body above it
  const halfBase = polylineLength(draft.neckSeam.back) + polylineLength(draft.neckSeam.front);
  const collarEdge = 2 * (polylineLength(draft.collar.outline) - halfBase) / 10;
  // The энгэр runs from the neck to the underarm; the outer front's flap lies on its right, so it is followed backwards.
  const opening = [...draft.enger].reverse().map(cm);
  // The sleeve is drafted folded at the shoulder: its end, unfolded, runs up from D to its mirror over the fold.
  const end = { x: A2.x / 10, low: (D.y - A2.y) / 10 };
  const sleeveEnd = [{ x: end.x, y: end.low }, { x: end.x, y: -end.low }];
  const hemLength = polylineLength(hem);
  const halfHem = [...[...hem].reverse().map(mirror), ...hem.slice(1)]; // a back or outer front's hem, both its halves
  const facing = (id: PieceId, edge: Point[], cut: PatternPiece["cut"]) => finishPiece(draftFacing(id, edge, FACING_CM, cut), FACING_ALLOWANCE_CM);
  // One strip is one sleeve end round: one per sleeve (D-95).
  const sleeves = hasCuff ? [] : [{ ...strip("deelSleeveEdging", 2 * end.low), copies: 2 }, facing("deelSleeveFacing", sleeveEnd, "pair")];
  return [
    strip("deelCollarEdging", collarEdge),
    strip("deelOpeningEdging", polylineLength(opening)),
    // Back (two quarters), outer front (its half and the flap: two quarters) and inner front (one quarter).
    strip("deelHemEdging", 5 * hemLength),
    ...sleeves.slice(0, 1),
    facing("deelOpeningFacing", opening, "single"),
    facing("deelHemFacing", halfHem, "pair"),
    facing("deelInnerHemFacing", hem, "single"),
    ...sleeves.slice(1),
  ];
}
