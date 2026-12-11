import type { DeelDraft } from "@/types/deel";
import type { DeelAllowances, DeelPatternPiece } from "@/types/deelPattern";
import type { Point } from "@/types/pattern";
import { cutLineOf } from "./cutLineOf";

const same = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y) < 1e-6;

/**
 * The body quarter as a cuttable piece. The outline runs З → B (centre, fold) → hem → side and underarm seams → D →
 * A2 (sleeve end) → shoulder fold → front neck → З. Centre and shoulder are folds (fabric folded in four, source §2),
 * so they get no allowance. The neck's sewing line is the neckline seam (`draft.neckSeam`), 1 cm into the cloth, so its
 * 1 cm allowance brings the cut back onto the books' neck template. Back neck and inner front neck are extra cut lines for one
 * layer each; the энгэр is marked.
 */
export function deelBodyPiece(draft: DeelDraft, allowances: DeelAllowances): DeelPatternPiece {
  const neckPoints = draft.frontNeck.length - 1;
  const net = [draft.neckSeam.front.at(-1)!, ...draft.outline.slice(1, draft.outline.length - neckPoints), ...draft.neckSeam.front.slice(0, -1)];
  const { B, H, D, A2, A1, Z } = draft.points;
  const at = (point: Point) => net.findIndex((p) => same(p, point));
  const [hemStart, seamStart, sleeveEnd, shoulder] = [at(B), at(H), at(D), at(A2)];

  const edgeAllowance = (i: number): number => {
    if (i < hemStart) return 0; // З → B, centre fold
    if (i < seamStart) return allowances.hem;
    if (i < sleeveEnd) return allowances.seam;
    if (i < shoulder) return allowances.sleeveEnd;
    if (i === shoulder) return 0; // A2 → neck, shoulder fold
    return allowances.neck;
  };
  const cut = cutLineOf(net, net.map((_, i) => edgeAllowance(i)));

  const grainX = A1.x / 2;
  const neckWidth = Math.max(...draft.backNeck.map((p) => p.x));

  return {
    id: "body",
    net,
    cut,
    folds: [
      [Z, B],
      [A2, net[shoulder + 1]],
    ],
    grain: [
      { x: grainX, y: draft.waistY },
      { x: grainX, y: draft.hipY + (B.y - draft.hipY) / 2 },
    ],
    lines: [
      { kind: "cut", label: "backNeck", points: draft.backNeck, net: draft.neckSeam.back, labelAt: { x: neckWidth + 12, y: -3 } },
      { kind: "cut", label: "innerNeck", points: draft.frontNeck, net: draft.neckSeam.front, labelAt: { x: neckWidth + 12, y: Z.y - 16 } },
      { kind: "mark", label: "enger", points: draft.enger },
    ],
  };
}
