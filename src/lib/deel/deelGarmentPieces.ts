import type { DeelDraft } from "@/types/deel";
import type { DeelAllowances, DeelDesign, DeelGarmentPiece } from "@/types/deelPattern";
import type { Point } from "@/types/pattern";
import { cutLineOf } from "./cutLineOf";
import { DEEL_PATTERN_SETTINGS } from "./deelPatternSettings";

const mirror = (p: Point): Point => ({ x: -p.x, y: p.y });
const same = (a: Point, b: Point) => Math.abs(a.x - b.x) < 0.01 && Math.abs(a.y - b.y) < 0.01;
const area = (points: Point[]) => points.reduce((sum, p, i) => sum + (p.x * points[(i + 1) % points.length].y - points[(i + 1) % points.length].x * p.y), 0) / 2;

/** The quarter block with the given neck (from the shoulder fold to the centre line) in place of the front neck. */
function quarterWith(draft: DeelDraft, neck: Point[]): Point[] {
  const body = draft.outline.slice(1, draft.outline.length - (draft.frontNeck.length - 1));
  return [neck.at(-1)!, ...body, ...neck.slice(0, -1)];
}

/** Both halves of a quarter that has its centre edge first (centre neck → B): mirrored about the centre line. */
function bothHalves(quarter: Point[]): Point[] {
  const round = quarter.slice(1);
  return [...round, quarter[0], ...[...round].reverse().slice(0, -1).map(mirror)];
}

/**
 * Cutting line with the deel's allowances: hem edges (low and level), sleeve ends (upright at the sleeve's end) and the
 * rest as seams. The polygon is first turned the way the draft runs, as `cutLineOf` expects.
 */
function withCut(net: Point[], reference: Point[], allowances: DeelAllowances, hemFrom: number, sleeveEnd: number): { net: Point[]; cut: Point[] } {
  const turned = Math.sign(area(net)) === Math.sign(area(reference)) ? net : [...net].reverse();
  const edges = turned.map((p, i) => {
    const q = turned[(i + 1) % turned.length];
    if (p.y > hemFrom && q.y > hemFrom && Math.abs(q.y - p.y) < Math.abs(q.x - p.x)) return allowances.hem;
    if (Math.abs(q.x - p.x) < 1 && Math.abs(p.x) >= sleeveEnd - 1) return allowances.sleeveEnd;
    return allowances.seam;
  });
  return { net: turned, cut: cutLineOf(turned, edges) };
}

/**
 * The deel as the pieces that are actually cut, unfolded from the drafted quarter (docs/drafting/deel.md §2): the back
 * (both halves, back neck), the outer front (its own half plus the энгэр flap that crosses to the other side seam, as
 * the block's энгэр line draws it), the inner front (one quarter, front neck), the stand collar (both halves) and, when
 * the photo shows one, a straight band cuff per sleeve (`cuffBandDepth`, our assumption). Pure; mm.
 */
export function deelGarmentPieces(draft: DeelDraft, design: DeelDesign, allowances: DeelAllowances): DeelGarmentPiece[] {
  const { C2, D, A2 } = draft.points;
  // Necks on their sewing line (1 cm into the cloth); the seam allowance takes the cut back to the books' template.
  const backNeck = draft.neckSeam.back.map((p) => ({ x: p.x, y: -p.y })).reverse();
  const back = quarterWith(draft, backNeck);
  const front = quarterWith(draft, draft.neckSeam.front);

  const toC2 = draft.outline.findIndex((p) => same(p, C2));
  const hemAndSide = draft.outline.slice(1, toC2 + 1).reverse();
  const flap = [...draft.enger, ...hemAndSide.slice(1)];
  const outerFront = [front[0], ...flap, ...front.slice(2).map(mirror)];

  const piece = (id: DeelGarmentPiece["id"], net: Point[], count: number, contrast = false, folds: [Point, Point][] = []): DeelGarmentPiece => ({
    id,
    ...withCut(net, front, allowances, draft.hipY, A2.x),
    count,
    contrast,
    folds,
  });

  const pieces: DeelGarmentPiece[] = [piece("back", bothHalves(back), 1), piece("outerFront", outerFront, 1), piece("innerFront", front, 1)];

  if (design.collar) {
    const half = draft.collar.outline;
    const whole = [...half, ...[...half].reverse().slice(1, -1).map(mirror)];
    const collarCut = withCut(whole, front, { ...allowances, seam: allowances.collar }, Infinity, Infinity);
    // Matching marks on the base: both shoulders and the back centre.
    const { shoulderNotch } = draft.collar;
    const notches = [mirror(shoulderNotch), { x: 0, y: 0 }, shoulderNotch];
    // Outer and inner collar, then the interfacing (жийргэвч) for the outer one: the finished shape, no allowance.
    pieces.push({ id: "collar", ...collarCut, count: 2, contrast: false, folds: [], notches });
    pieces.push({ id: "collarInterfacing", net: collarCut.net, cut: collarCut.net, count: 1, contrast: false, folds: [], notches });
  }
  if (design.cuffBand) {
    const around = 2 * D.y;
    const depth = DEEL_PATTERN_SETTINGS.cuffBandDepth;
    const band = [
      { x: 0, y: 0 },
      { x: 0, y: 2 * depth },
      { x: around, y: 2 * depth },
      { x: around, y: 0 },
    ];
    pieces.push(piece("cuff", band, 2, true, [[{ x: 0, y: depth }, { x: around, y: depth }]]));
  }
  return pieces;
}
