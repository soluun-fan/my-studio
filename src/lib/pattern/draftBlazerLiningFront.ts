import type { BlazerBlock, BlazerFront } from "@/types/blazer";
import type { PieceDraft, Point } from "@/types/pattern";
import { BLAZER_ALLOWANCE } from "./blazerAllowance";
import { blazerArmhole } from "./blazerArmhole";
import { blazerFacingLine } from "./blazerFacingLine";
import { fishEyeDart } from "./fishEyeDart";

/**
 * The front lining (ALD p.130), cut as a pair: the front without its facing, sewn to the facing line (its seam allowance is the
 * book's 1 on the facing line), the shoulder point 1 out and 1 up, the underarm 1 out and 0.5 up, 0.5 out lower down the side,
 * ending 2 above the cloth's cut hem. The shoulder dart and the fish-eye dart stay as on the front (laid as pleats in a lining).
 */
export function draftBlazerLiningFront(block: BlazerBlock, front: BlazerFront, seamAllowance: number): PieceDraft {
  const cf = block.p14.x, mirror = ({ x, y }: Point): Point => ({ x: cf - x, y });
  const [p21, p22, p25, p24, p23] = [block.p21, block.p22, block.p25, block.p24, block.p23].map(mirror);
  const tip = { x: cf - block.p28.x + 1, y: block.p28.y - 1 }, underarm = { x: cf - block.p29.x + 1, y: block.p29.y - 0.5 };
  const waist = { x: cf - block.frontWaist.x + 0.5, y: block.waistY };
  const hemY = block.hemY + BLAZER_ALLOWANCE.hem - BLAZER_ALLOWANCE.liningAboveHem - seamAllowance;
  const line = blazerFacingLine(front, p21), foot = line.to;
  const along = { x: p22.y - tip.y, y: tip.x - p22.x };
  return {
    id: "liningFront",
    cut: "pair",
    start: p21,
    outline: [
      { kind: "line", to: p25, edge: "dart" },
      { kind: "line", to: p22, edge: "dart" },
      { kind: "line", to: tip, edge: "shoulder" },
      ...blazerArmhole([{ ...tip, along }, { ...p24, along: { x: 0, y: 1 } }], p23, block.curveDepth.front, underarm),
      { kind: "line", to: waist, edge: "side", continues: true },
      { kind: "line", to: { x: front.sideHem.x + 0.5, y: hemY }, edge: "side" },
      { kind: "line", to: { x: foot.x, y: hemY }, edge: "hem" },
      { kind: "line", to: foot, edge: "facingLine", continues: true },
      { kind: "cubic", c1: line.c2, c2: line.c1, to: p21, edge: "facingLine" },
    ],
    notches: [],
    guides: fishEyeDart({ ...block.frontDart, x: cf - block.frontDart.x }),
    grainline: { from: { x: underarm.x * 0.55, y: underarm.y + 4 }, to: { x: underarm.x * 0.55, y: hemY - 6 } },
    labelAt: { x: underarm.x * 0.6, y: underarm.y + (hemY - underarm.y) * 0.35 },
    dimensions: [],
  };
}
