import type { DeelDraft } from "@/types/deel";
import type { DeelAllowances, DeelPatternPiece } from "@/types/deelPattern";
import type { Point } from "@/types/pattern";
import { cutLineOf } from "./cutLineOf";

const same = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y) < 1e-6;
const mirror = ({ x, y }: Point): Point => ({ x: -x, y });

/**
 * The inner энгэр (дотоод энгэр): the part of the right front that lies under the outer front's lap, below the энгэр line. Cut on cloth
 * folded in four, the quarter gives the back, the outer front (its left half and, through the centre fold, the lap below the энгэр) and
 * the right front above the энгэр; this piece is the rest of the inner front. DT11 p.109 cuts the энгэр from the cloth left over at
 * the underarm («Суганы ухлаадаснаас гарсан материалаар энгэр ... эсгэнэ») and the inner энгэр on its own («дотоод энгэрийг ...
 * дангаар нь эсгэнэ»), joined to the right front along the энгэр line, or whole without a join when the cloth allows; DT11 p.112
 * lists outer and inner энгэр. Its lines are the quarter's own: centre З → B, hem B → H, side H → C2, the энгэр C2 → З1 → З.
 * Drawn as the wearer's right seen from the outside (x ≤ 0, as the 3D inner front). DECISION(D-97), VERIFY(pattern-maker): the
 * allowances (the join along the энгэр and the free centre edge take the seam allowance).
 */
export function deelInnerEngerPiece(draft: DeelDraft, allowances: DeelAllowances): DeelPatternPiece {
  const { B, C2, Z } = draft.points;
  const toC2 = draft.outline.findIndex((p) => same(p, C2));
  const hemAndSide = draft.outline.slice(1, toC2 + 1); // B → hem → H → side → C2
  const enger = [...draft.enger].reverse().slice(1, -1); // on from C2 up to З1, which closes back to З
  const net = [Z, ...hemAndSide, ...enger];
  const hemEnd = net.findIndex((p) => same(p, draft.points.H));
  // З → B centre, B → H hem, then side and энгэр.
  const cut = cutLineOf(net, net.map((_, i) => (i >= 1 && i < hemEnd ? allowances.hem : allowances.seam)));
  const grainX = draft.points.Z1.x / 2;
  return {
    id: "innerEnger",
    net: net.map(mirror),
    cut: cut.map(mirror),
    folds: [],
    grain: [mirror({ x: grainX, y: draft.waistY }), mirror({ x: grainX, y: draft.hipY + (B.y - draft.hipY) / 2 })],
    lines: [],
  };
}
