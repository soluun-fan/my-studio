import { collarEndsOf } from "@/lib/deel/collarEndsOf";
import { deelBodyPiece } from "@/lib/deel/deelBodyPiece";
import { deelCollarPiece } from "@/lib/deel/deelCollarPiece";
import { deelCuffPiece } from "@/lib/deel/deelCuffPiece";
import { deelButtonMarks } from "@/lib/deel/deelButtonMarks";
import { deelButtonStrips } from "@/lib/deel/deelButtonStrips";
import { deelFinishPieces } from "@/lib/deel/deelFinishPieces";
import { deelInnerEngerPiece } from "@/lib/deel/deelInnerEngerPiece";
import { deelInputOf } from "@/lib/deel/deelInputOf";
import { deelLineNotches } from "@/lib/deel/deelLineNotches";
import { DEEL_PATTERN_SETTINGS } from "@/lib/deel/deelPatternSettings";
import { draftDeel } from "@/lib/deel/draftDeel";
import type { DeelPatternPiece } from "@/types/deelPattern";
import type { PieceMark } from "@/types/pieceMark";
import type { DraftedPattern, GarmentSpec, OutlineSegment, PatternPiece, PieceId, Point } from "@/types/pattern";
import { draftStrip } from "./draftStrip";
import { finishPiece } from "./finishPiece";
import { layoutPieces } from "./layoutPieces";
import { pointsToPath } from "./pointsToPath";
import { SASH_TAIL_CM } from "./sashTailCm";
import { SASH_WINDS } from "./sashWinds";
import { SASH_WIDTHS_CM } from "./sashWidths";


/** Outer and inner collar, the outer interfaced (DT9 p.26, p.30; D-94's steps; `deelGarmentPieces` cuts the same): D-95. */
const COLLAR_CUT = { copies: 2, interfacing: 1 };

const cm = ({ x, y }: Point): Point => ({ x: x / 10, y: y / 10 });
const isOnLine = (p: Point, [a, b]: [Point, Point]) => Math.abs((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x)) / Math.max(1e-9, Math.hypot(b.x - a.x, b.y - a.y)) < 0.01;

/** A deel piece (mm, with its own cut line) as a studio piece (cm): its sewing line edge by edge, folds marked, its cut line kept. */
function studioPiece(piece: DeelPatternPiece, id: PieceId, cut: PatternPiece["cut"] = "fold"): PatternPiece {
  const net = piece.net.map(cm), folds = piece.folds.map(([a, b]): [Point, Point] => [cm(a), cm(b)]);
  const outline: OutlineSegment[] = net.map((_, i) => {
    const from = net[i], to = net[(i + 1) % net.length];
    return { kind: "line", to, ...(folds.some((fold) => isOnLine(from, fold) && isOnLine(to, fold)) && { onFold: true }) };
  });
  const cutPoints = piece.cut.map(cm), [grainFrom, grainTo] = piece.grain.map(cm);
  const xs = cutPoints.map(({ x }) => x), ys = cutPoints.map(({ y }) => y);
  const label = { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 };
  return {
    id, cut, start: net[0], outline, notches: deelLineNotches(piece), grainline: { from: grainFrom, to: grainTo }, labelAt: label, dimensions: [],
    seamPath: pointsToPath(net), cutPath: pointsToPath(cutPoints), cutPoints, allowance: DEEL_PATTERN_SETTINGS.allowances.seam / 10,
    bounds: { minX: Math.min(...xs), minY: Math.min(...ys), maxX: Math.max(...xs), maxY: Math.max(...ys) }, origin: { x: 0, y: 0 },
  };
}

/**
 * The traditional women's deel (docs/drafting/deel.md, `draftDeel`, D-43) on the studio's sheet: its body quarter (cut on the
 * cloth folded in four: centre and shoulder are folds), the inner энгэр under the lap, its stand collar, as the 3D drapes them (`deelDesign`), with a sash
 * when the deel is belted, the цомбон cuff when chosen, its edgings and facings, and its knot buttons and loops with their places marked (D-74) (D-66: cut as a pair, its base as long as the sleeve end round). Drafted from `spec.deel`, or the demo wearer's entries until there are any.
 */
export function draftDeelPattern(spec: GarmentSpec): DraftedPattern {
  const draft = draftDeel(deelInputOf(spec));
  const { allowances } = DEEL_PATTERN_SETTINGS;
  const sash = spec.style.hasSash ? [finishPiece(draftStrip("sash", SASH_WINDS * spec.measurements.waist + 2 * SASH_TAIL_CM, SASH_WIDTHS_CM[spec.style.sashWidth ?? "narrow"], false), spec.style.seamAllowance)] : [];
  // The sleeve end A2–D is drafted on the folded sleeve, so the opening the cuff is sewn round is twice it.
  const cuff = spec.style.deelCuff === "pointed" ? [studioPiece(deelCuffPiece(2 * (draft.points.D.y - draft.points.A2.y), allowances), "deelCuff", "pair")] : [];
  // A deel the photo showed without knot buttons has none drafted; their places stay the poster's (D-74).
  const hasKnots = spec.style.deelButtons !== "none", marks = hasKnots ? deelButtonMarks(draft) : { body: [], collar: [] };
  // DT9 p.25, DT11 p.97: the энгэр is drawn on the block; the neck template's back half is 1 cm shallower than the front the outline is cut to.
  const bodyMarks: PieceMark[] = [{ points: draft.enger.map(cm), label: "enger" }, { points: draft.backNeck.map(({ x, y }) => cm({ x, y: -y })), label: "backNeck" }];
  // D-85: the knot holds the collar's front ends together from the base to the corner's rounding, as the 3D collar is sewn.
  const [base, top] = collarEndsOf(draft.collar.front).joined.map(cm), inside = base.x - 0.4;
  const collarMarks: PieceMark[] = [{ points: [{ x: inside, y: base.y }, { x: inside, y: top.y }, top], label: "collarJoin", isCaptionLeft: true }];
  // The inner front's part under the lap, which the quarter cut in four does not give (D-97): the 3D inner front is drawn from it too.
  const innerEnger = { ...studioPiece(deelInnerEngerPiece(draft, allowances), "deelInnerEnger", "single"), hemAllowance: allowances.hem / 10 };
  const pieces = [{ ...studioPiece(deelBodyPiece(draft, allowances), "deelBody"), guides: marks.body, marks: bodyMarks, hemAllowance: allowances.hem / 10 }, { ...studioPiece(deelCollarPiece(draft.collar, allowances), "deelCollar"), guides: marks.collar, marks: collarMarks, ...COLLAR_CUT }, innerEnger, ...cuff, ...deelFinishPieces(draft, cuff.length > 0), ...(hasKnots ? deelButtonStrips() : []), ...sash];
  // The deel opens down its front and under the arm: no neck check, no set-in sleeve, no front and back to match.
  return { pieces, ...layoutPieces(pieces), armholeLength: 0, sleeveCapLength: 0, necklineLength: 0, neckbandLength: 0, seamMismatch: 0 };
}
