import type { OutlineSegment, PieceDraft, Point } from "@/types/pattern";
import { RAGLAN } from "./raglan";
import { splitCubicFromEnd } from "./splitCubicFromEnd";
import type { SegmentPart } from "./splitSegmentAt";

const segmentOf = ({ to, handles }: SegmentPart, edge: string): OutlineSegment =>
  handles ? { kind: "cubic", c1: handles[0], c2: handles[1], to, edge } : { kind: "line", to, edge };

/**
 * A set-in bodice (`draftBodice`) recut for a raglan sleeve (E1): its neckline stops `RAGLAN.neck` cm short of the neck point,
 * and the raglan seam runs straight from there to the armhole's notch, then down the armhole to the underarm. The shoulder and
 * the armhole above the notch go to the sleeve. Also how much neckline it gave the sleeve (cm).
 */
export function raglanBodice(bodice: PieceDraft, side: "front" | "back"): { piece: PieceDraft; neckGiven: number } {
  const shoulder = bodice.outline.findIndex(({ edge }) => edge === "shoulder");
  const armhole = bodice.outline[shoulder + 1];
  if (shoulder < 1 || armhole.kind !== "cubic") throw new Error(`No shoulder and armhole to recut on ${bodice.id}`);
  const neckEnd = bodice.outline[shoulder - 1];
  const neckFrom: Point = shoulder > 1 ? bodice.outline[shoulder - 2].to : bodice.start;
  const neckGiven = RAGLAN.neck[side];
  // The neck's last segment, cut where `neckGiven` cm of it are left.
  const [neckKept] = neckEnd.kind === "cubic"
    ? splitCubicFromEnd(neckFrom, neckEnd.c1, neckEnd.c2, neckEnd.to, neckGiven)
    : (() => {
      const length = Math.hypot(neckEnd.to.x - neckFrom.x, neckEnd.to.y - neckFrom.y), t = 1 - neckGiven / length;
      return [{ from: neckFrom, to: { x: neckFrom.x + (neckEnd.to.x - neckFrom.x) * t, y: neckFrom.y + (neckEnd.to.y - neckFrom.y) * t }, handles: null }];
    })();
  // The armhole drawn from the shoulder tip down: what is left below its notch.
  const tip = bodice.outline[shoulder].to;
  const [, below] = splitCubicFromEnd(tip, armhole.c1, armhole.c2, armhole.to, RAGLAN.notch[side]);
  const outline: OutlineSegment[] = [
    ...bodice.outline.slice(0, shoulder - 1),
    segmentOf(neckKept, "neck"),
    { kind: "line", to: below.from, edge: "raglan" },
    segmentOf(below, "raglan"),
    ...bodice.outline.slice(shoulder + 2),
  ];
  return {
    piece: {
      ...bodice, outline,
      // The armhole's notch is now the raglan's corner, and the shoulder's width is gone.
      notches: bodice.notches.filter(({ at }) => Math.hypot(at.x - below.from.x, at.y - below.from.y) > 0.5),
      dimensions: bodice.dimensions.filter(({ kind }) => kind !== "shoulder"),
    },
    neckGiven,
  };
}
