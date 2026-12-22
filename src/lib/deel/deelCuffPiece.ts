import type { DeelAllowances, DeelPatternPiece } from "@/types/deelPattern";
import type { Point } from "@/types/pattern";
import { cutLineOf } from "./cutLineOf";

/**
 * The цомбон cuff's marks, mm (docs/drafting/deel-cuffs.md §2, DT11 p.99 Fig. 2.1.7). Where the book gives a range the value lies
 * inside it (D-33); where the figure gives no position along an edge, the share is read off the figure, which is not to scale
 * (DECISION(D-66), VERIFY(pattern-maker)).
 */
const CUFF = {
  side: { out: 20, up: 80 }, // DT11 p.99: 2 cm out past each end of the base, 8 cm up
  centreRise: 40, // DT11 p.99: the base rises 4 cm at the centre
  baseCurve: { front: 9, back: 8 }, // DT11 p.99: 0.8–1 cm (front), 0.8 cm (back) off the straight halves
  peak: 130, // DT11 p.99: 12–15 cm above the centre rise
  front: [{ at: 0.3, off: -4 }, { at: 0.7, off: 20 }], // DT11 p.99: 0.4 cm in near the corner, 2 cm out near the peak
  back: { inAt: 100, inOff: -8, out: { at: 0.7, off: 20 } }, // DT11 p.99: 0.8 cm in 10 cm from the corner, 2 cm out near the peak
  samples: 12,
};

const lerp = (a: Point, b: Point, t: number): Point => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

/** A point `share` of the way from `a` to `b`, moved `off` mm square off the line: positive to the right of a → b as seen on screen (y down). */
function offChord(a: Point, b: Point, share: number, off: number): Point {
  const length = Math.hypot(b.x - a.x, b.y - a.y), p = lerp(a, b, share);
  return { x: p.x + ((a.y - b.y) / length) * off, y: p.y + ((b.x - a.x) / length) * off };
}

/** A smooth curve through `points` (Catmull-Rom, ends held), sampled; the last point is left out for the next edge. */
function through(points: Point[]): Point[] {
  const out: Point[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [p0, p1, p2, p3] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(points.length - 1, i + 2)]];
    for (let s = 0; s < CUFF.samples; s++) {
      const t = s / CUFF.samples, t2 = t * t, t3 = t2 * t;
      const axis = (k: "x" | "y") => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t3);
      out.push({ x: axis("x"), y: axis("y") });
    }
  }
  return out;
}

const pathLength = (points: Point[]) => points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p.x - points[i].x, p.y - points[i].y), 0);

/** The base edge, front corner → centre → back corner, for a straight base `width` mm long (y down: up is negative). */
function base(width: number): Point[] {
  const left = { x: -width / 2, y: 0 }, centre = { x: 0, y: -CUFF.centreRise }, right = { x: width / 2, y: 0 };
  return [...through([left, offChord(left, centre, 0.5, -CUFF.baseCurve.front), centre]), ...through([centre, offChord(centre, right, 0.5, -CUFF.baseCurve.back), right]), right];
}

/**
 * The цомбон cuff (DT11 p.99 Fig. 2.1.7) as a cuttable piece, front half left, back half right, y down. Its base is sewn round the
 * sleeve end, so it is made as long as the opening (`opening`, mm: twice the drafted sleeve end A2–D, the sleeve being folded) the
 * way the stand collar is matched to its neck; the two 8 cm sides meet in the underarm seam. The sleeve is left as drafted:
 * whether Fig. 2.1.8 shortens it is not settled (DECISION(D-66), VERIFY(pattern-maker)). Pure; mm.
 */
export function deelCuffPiece(opening: number, allowances: DeelAllowances): DeelPatternPiece {
  let width = opening;
  for (let i = 0; i < 6; i++) width *= opening / pathLength(base(width));
  const bottom = base(width);
  const half = width / 2;
  const outerFront = { x: -half - CUFF.side.out, y: -CUFF.side.up }, outerBack = { x: half + CUFF.side.out, y: -CUFF.side.up };
  const peak = { x: 0, y: -CUFF.centreRise - CUFF.peak };
  const backIn = CUFF.back.inAt / Math.hypot(peak.x - outerBack.x, peak.y - outerBack.y);
  // Travelling outer back → peak → outer front, a positive offset is out of the cuff; shares are from each outer corner.
  const backEdge = through([outerBack, offChord(outerBack, peak, backIn, CUFF.back.inOff), offChord(outerBack, peak, CUFF.back.out.at, CUFF.back.out.off), peak]);
  const frontEdge = through([peak, ...CUFF.front.map(({ at, off }) => offChord(peak, outerFront, 1 - at, off)).reverse(), outerFront]);
  const net = [...bottom, ...backEdge, ...frontEdge, outerFront];
  // DECISION(D-66): the deel's seam allowance on every edge (DT9 p.31 sews 1 cm in); grain down the centre line.
  const cut = cutLineOf(net, net.map(() => allowances.seam));
  return { id: "cuff", net, cut, folds: [], grain: [{ x: 0, y: -CUFF.centreRise - 10 }, { x: 0, y: peak.y + 20 }], lines: [] };
}
