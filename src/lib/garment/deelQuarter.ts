import type { DeelDraft } from "@/types/deel";
import type { Point } from "@/types/pattern";

/** The quarter block's lines (m, x ≥ 0, y down from the shoulder fold), each in the direction it is sewn. */
export type DeelQuarter = {
  /** Front neck N → F (centre), the same on both fronts; back neck T → N, T on the back's centre below the fold. Both on the neck's sewing line. */
  neckFront: Point[];
  neckBack: Point[];
  /** Shoulder fold N → S, and on along the sleeve S → A2. */
  shoulder: Point[];
  fold: Point[];
  wrist: Point[];
  /** Sleeve underseam D → C1 → C3, and the body's part of the underarm curve C3 → C2. */
  sleeveUnder: Point[];
  underarm: Point[];
  /** Where the block is divided to be laid round trunk and arm: S → C3. */
  arm: Point[];
  side: Point[];
  hem: Point[];
  centreInner: Point[];
  /** Outer front opening: F → З down the centre, З → З1, the button's place З1 → 1 cm below, and on down and round to C2. */
  engerCentre: Point[];
  engerTop: Point[];
  button: Point[];
  engerLow: Point[];
};

/** The button sits on this much (m) of the opening below З1. */
const BUTTON = 0.01;

const metres = (points: Point[]) => points.map(({ x, y }) => ({ x: x / 1000, y: y / 1000 }));
const distinct = (points: Point[]) => points.filter((point, k) => k === 0 || Math.hypot(point.x - points[k - 1].x, point.y - points[k - 1].y) > 1e-9);
const nearest = (points: Point[], target: Point) =>
  points.reduce((best, point, k) => (Math.hypot(point.x - target.x, point.y - target.y) < Math.hypot(points[best].x - target.x, points[best].y - target.y) ? k : best), 0);

/**
 * The deel's quarter block (docs/drafting/deel.md, drafted by `draftDeel` in mm) as named lines for building 3D pieces. `splitX`
 * (m) is where the shoulder fold is divided between body and sleeve: the line from there to C3 parts what is laid round the
 * trunk from what is laid round the arm. DECISION(D-29).
 */
export function deelQuarter(draft: DeelDraft, splitX: number): DeelQuarter {
  const { points: P, outline } = draft;
  const same = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y) < 1e-6;
  // The outline runs F, B, the hem to H, the side up to C2, the underarm curve to C1, D, A2, then the front neck from N towards F.
  // The necks are sewn on their sewing line, 1 cm into the cloth from the template's cut (`draft.neckSeam`), as the 2D pattern draws
  // them and the collar is drafted to; the back's hollow goes down into the back (DT9 p.25: "the back takes the circle").
  const { front: frontSeam, back: backSeam } = draft.neckSeam;
  const F = frontSeam.at(-1)!;
  const atH = outline.findIndex((point, k) => k > 1 && same(point, P.H));
  const atC2 = outline.findIndex((point, k) => k > atH && same(point, P.C2));
  const atC1 = outline.findIndex((point, k) => k > atC2 && same(point, P.C1));
  const curve = outline.slice(atC2, atC1 + 1);
  const atC3 = nearest(curve, P.C3);
  const N = frontSeam[0];
  const backNeck = [...backSeam.slice(0, -1).map(({ x, y }) => ({ x, y: -y })), N];
  const S = { x: splitX * 1000, y: 0 };
  const below = Math.min(P.Z1.y + BUTTON * 1000, draft.enger[2]?.y ?? P.Z1.y + BUTTON * 1000);
  const Z1b = { x: P.Z1.x, y: below };
  return {
    neckFront: metres(distinct(frontSeam)),
    neckBack: metres(distinct(backNeck)),
    shoulder: metres([N, S]),
    fold: metres([S, P.A2]),
    wrist: metres([P.A2, P.D]),
    sleeveUnder: metres(distinct([P.D, ...curve.slice(atC3).reverse()])),
    underarm: metres(distinct(curve.slice(0, atC3 + 1).reverse())),
    arm: metres([S, curve[atC3]]),
    side: metres(distinct(outline.slice(atH, atC2 + 1).reverse())),
    hem: metres(distinct(outline.slice(1, atH + 1).reverse())),
    centreInner: metres([F, P.B]),
    engerCentre: metres([F, P.Z]),
    engerTop: metres([P.Z, P.Z1]),
    button: metres([P.Z1, Z1b]),
    engerLow: metres(distinct([Z1b, ...draft.enger.slice(2)])),
  };
}
