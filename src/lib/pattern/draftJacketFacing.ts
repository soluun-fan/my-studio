import type { OutlineSegment, PieceDraft, Point } from "@/types/pattern";

/** The facing's width at the shoulder and at the hem (cm): the defaults of `docs/drafting/adaptations.md` (front buttons and facings). */
const WIDTH = { shoulder: 4, hem: 6 };

/**
 * A zip jacket's front facing, traced from the opened front (`openFront`), cut as a pair: the front edge, the neck and the first 4 cm
 * of the shoulder as on the front, 6 cm wide at the hem. TODO(pattern-maker): the inner edge is a plain curve of ours; no turn-of-cloth added.
 */
export function draftJacketFacing(front: PieceDraft): PieceDraft {
  const [edge, neck, shoulder] = front.outline, foot = front.start, neckPoint = neck.to, tip = shoulder.to;
  const share = WIDTH.shoulder / Math.hypot(tip.x - neckPoint.x, tip.y - neckPoint.y);
  const top: Point = { x: neckPoint.x + (tip.x - neckPoint.x) * share, y: neckPoint.y + (tip.y - neckPoint.y) * share };
  const bottom: Point = { x: foot.x + WIDTH.hem, y: foot.y }, height = foot.y - top.y;
  const inner: OutlineSegment = { kind: "cubic", c1: { x: top.x, y: top.y + height / 3 }, c2: { x: bottom.x, y: top.y + height / 2 }, to: bottom, edge: "inner" };
  return {
    id: "facing",
    cut: "pair",
    start: foot,
    outline: [edge, neck, { kind: "line", to: top, edge: "shoulder" }, inner, { kind: "line", to: foot, edge: "hem", isHem: front.outline.at(-1)!.isHem }],
    notches: [],
    grainline: { from: { x: foot.x + WIDTH.hem / 2, y: foot.y - height * 0.5 }, to: { x: foot.x + WIDTH.hem / 2, y: foot.y - 6 } },
    labelAt: { x: foot.x + WIDTH.hem * 0.3, y: foot.y - height * 0.3 },
    dimensions: [],
  };
}
