import type { BlazerBlock, BlazerFront } from "@/types/blazer";
import type { PieceDraft, Point } from "@/types/pattern";
import { BLAZER_ALLOWANCE } from "./blazerAllowance";
import { blazerFacingLine } from "./blazerFacingLine";

/**
 * The blazer's front facing (D-68), cut as a pair: the front's edge from the hem up the front curve, front edge, rever and gorge to
 * the neck point and along the shoulder to the dart's first leg, then the facing line down to A on the hem. ALD p.129: 1 on every
 * seam edge, and a little extra on the outer edge from the collar point C to the break point D (`facingExtra`), so it rolls under.
 */
export function draftBlazerFacing(block: BlazerBlock, front: BlazerFront, seamAllowance: number): PieceDraft {
  const cf = block.p14.x, top: Point = { x: cf - block.p21.x, y: block.p21.y };
  const line = blazerFacingLine(front, top), foot = front.hem[0].to, [, toB, toEnd] = front.hem;
  const outer = seamAllowance + BLAZER_ALLOWANCE.facingExtra;
  return {
    id: "facing",
    cut: "pair",
    start: foot,
    outline: [
      { kind: "cubic", ...toB, edge: "hem", continues: true },
      { kind: "cubic", ...toEnd, edge: "hem" },
      { kind: "cubic", ...front.frontCurve, edge: "placket", continues: true },
      { kind: "line", to: front.breakPoint, edge: "placket" },
      { kind: "cubic", c1: front.reverC1, c2: front.reverC2, to: front.reverPoint, edge: "rever" },
      { kind: "line", to: front.collarPoint, edge: "reverTop" },
      { kind: "line", to: front.gorgeTop, edge: "neck", continues: true },
      { kind: "line", to: front.neckPoint, edge: "neck" },
      { kind: "line", to: top, edge: "shoulder" },
      { kind: "cubic", c1: line.c1, c2: line.c2, to: foot, edge: "facingLine" },
    ],
    notches: [],
    bookAllowances: { rever: outer, reverTop: outer },
    grainline: { from: { x: 0.5, y: front.breakPoint.y + 4 }, to: { x: 0.5, y: block.hemY - 6 } },
    labelAt: { x: 0.8, y: front.breakPoint.y - 10 },
    dimensions: [],
  };
}
