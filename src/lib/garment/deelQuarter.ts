import type { DeelDraft } from "@/types/deel";
import type { Point } from "@/types/pattern";

/** The quarter block's lines (m, x ≥ 0, y down from the shoulder fold), each in the direction it is sewn. */
export type DeelQuarter = {
  /** Front neck N → З, back neck T → N (above the fold), inner front neck N → З 1 cm lower. */
  neckFront: Point[];
  neckBack: Point[];
  neckInner: Point[];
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
  /** Outer front opening: З → З1, the button's place З1 → 1 cm below, and on down and round to C2. */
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
  // The outline runs З, B, H … C2 (side, upwards), the underarm curve to C1, D, A2, then the front neck from N towards З.
  const atC2 = outline.findIndex((point, k) => k > 1 && same(point, P.C2));
  const atC1 = outline.findIndex((point, k) => k > atC2 && same(point, P.C1));
  const curve = outline.slice(atC2, atC1 + 1);
  const atC3 = nearest(curve, P.C3);
  const N = outline[atC1 + 3];
  const S = { x: splitX * 1000, y: 0 };
  const below = Math.min(P.Z1.y + BUTTON * 1000, draft.enger[2]?.y ?? P.Z1.y + BUTTON * 1000);
  const Z1b = { x: P.Z1.x, y: below };
  const innerStart = draft.innerNeck[0];
  return {
    neckFront: metres(distinct([...outline.slice(atC1 + 3), P.Z])),
    neckBack: metres(distinct(draft.backNeck)),
    neckInner: metres(distinct([...outline.slice(atC1 + 3).filter((point) => point.y < innerStart.y - 1e-9), ...draft.innerNeck])),
    shoulder: metres([N, S]),
    fold: metres([S, P.A2]),
    wrist: metres([P.A2, P.D]),
    sleeveUnder: metres(distinct([P.D, ...curve.slice(atC3).reverse()])),
    underarm: metres(distinct(curve.slice(0, atC3 + 1).reverse())),
    arm: metres([S, curve[atC3]]),
    side: metres(distinct(outline.slice(2, atC2 + 1).reverse())),
    hem: metres([outline[2], P.B]),
    centreInner: metres([draft.innerNeck.at(-1)!, P.B]),
    engerTop: metres([P.Z, P.Z1]),
    button: metres([P.Z1, Z1b]),
    engerLow: metres(distinct([Z1b, ...draft.enger.slice(2)])),
  };
}
