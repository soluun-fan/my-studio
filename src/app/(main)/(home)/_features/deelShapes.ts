import { polylinePath } from "@/lib/deel/polylinePath";
import type { DeelDraft } from "@/types/deel";
import type { Point } from "@/types/pattern";

export type DeelShapes = {
  /** Quarter block size in mm (A at 0,0; x to the sleeve end, y down to the hem). */
  width: number;
  height: number;
  front: string;
  /** Back quarter above the shoulder fold (y negative): same block, back neck instead of front neck. */
  back: string;
  enger: string;
  innerNeck: string;
  backNeck: string;
  waist: string;
  hip: string;
  /** Whole neck opening, both sides, front and back (centred on A). */
  neckRing: string;
  collar: string;
  /** Parts the anatomy section can single out. */
  sleeve: string;
  underarm: string;
  sideHem: string;
};

const mirror = (points: Point[]) => points.map((p) => ({ x: -p.x, y: p.y }));

/**
 * SVG paths (mm) for drawing the real deel draft on the landing page: the quarter, its back, the neck opening and the
 * collar. Pure; only re-arranges what draftDeel returns (docs/drafting/deel.md §2: the back is the same block with
 * the back neck, step 9/15).
 */
export function deelShapes(draft: DeelDraft): DeelShapes {
  const { outline, backNeck, points } = draft;
  // outline = [З, B, …side…, …underarm…, D, A2, …front neck (from the shoulder towards З)]
  const a2 = outline.findIndex((p) => p.x === points.A2.x && p.y === points.A2.y);
  const body = outline.slice(1, a2 + 1);
  const frontNeck = [...outline.slice(a2 + 1), outline[0]];
  const back = [...body.map((p) => ({ x: p.x, y: -p.y })), ...[...backNeck].reverse()];
  const neckRing = [...frontNeck, ...mirror(frontNeck).reverse(), ...mirror(backNeck).reverse(), ...backNeck];
  const across = (y: number) => draft.guides.find((guide) => guide.from.x === 0 && guide.from.y === y && guide.to.y === y)!;
  const [waist, hip] = [across(draft.waistY), across(draft.hipY)];
  const at = (name: "C1" | "C2") => outline.findIndex((p) => p.x === points[name].x && p.y === points[name].y);
  const [c2, c1] = [at("C2"), at("C1")];

  return {
    width: points.A2.x,
    height: Math.max(points.B.y, points.H.y),
    front: polylinePath(outline, true),
    back: polylinePath(back, true),
    enger: polylinePath(draft.enger),
    // The textbook block has no separate inner-panel neck: the inner panel shares the front neck (DT9 p.25).
    innerNeck: polylinePath(draft.frontNeck),
    backNeck: polylinePath(backNeck),
    waist: polylinePath([waist.from, waist.to]),
    hip: polylinePath([hip.from, hip.to]),
    neckRing: polylinePath(neckRing, true),
    collar: polylinePath(draft.collar.outline, true),
    sleeve: polylinePath([points.A1, points.A2, points.D, points.C1, points.C], true),
    underarm: polylinePath(outline.slice(c2, c1 + 1)),
    sideHem: polylinePath(outline.slice(1, c2 + 1)),
  };
}
