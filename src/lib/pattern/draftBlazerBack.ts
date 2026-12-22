import type { BlazerBlock } from "@/types/blazer";
import type { OutlineSegment, PieceDraft, Point } from "@/types/pattern";
import { BLAZER_ALLOWANCE } from "./blazerAllowance";
import { blazerArmhole } from "./blazerArmhole";
import { fishEyeDart } from "./fishEyeDart";
import { notchOnEdge } from "./notchOnEdge";
import { smoothSegments } from "./smoothSegments";

/** A neck curve's handles between the centre and the neck point, as the casual jacket's (`draftJacketBody`). */
const NECK_CURVE = [0.55, 0.97, 0.45];

/**
 * The blazer's back (ALD p.20, standard shaping p.21), cut as a pair with a centre back seam 6, 38, 39; `lining` drafts its lining
 * as ALD p.130 says, cut on the fold with a 2 cm pleat at centre back: the shoulder point 1 out and 1 up, the underarm 1 out and
 * 0.5 up, 0.5 out lower down the side, ending 2 above the cloth's cut hem. `pitchY`: the back pitch point's level (the sleeve's BP).
 * VERIFY: the neck, armscye and centre back curves are drawn by hand in the book; the points they pass are its.
 */
export function draftBlazerBack(block: BlazerBlock, pitchY: number, seamAllowance: number, lining = false): PieceDraft {
  const { p1, p12, p8, p9, p6, p38, p39, backDart } = block;
  const out = (point: Point, x: number, y = 0): Point => (lining ? { x: point.x + x, y: point.y - y } : point);
  const hemY = lining ? block.hemY + BLAZER_ALLOWANCE.hem - BLAZER_ALLOWANCE.liningAboveHem - seamAllowance : block.hemY;
  const [tip, underarm, waist] = [out(block.p13, 1, 1), out(block.p29, 1, 0.5), out(block.backWaist, 0.5)];
  const hem = { x: out(block.backHem, 0.5).x, y: hemY }, centre = lining ? -BLAZER_ALLOWANCE.pleat : 0;
  const neck: OutlineSegment = { kind: "cubic", c1: { x: p12.x * NECK_CURVE[0], y: p1.y }, c2: { x: p12.x * NECK_CURVE[1], y: p1.y * NECK_CURVE[2] }, to: p12, edge: "neck" };
  const armhole = blazerArmhole([{ ...tip, along: { x: p12.y - tip.y, y: tip.x - p12.x } }, { ...p9, along: { x: 0, y: 1 } }], p8, block.curveDepth.back, underarm);
  const centreBack: OutlineSegment[] = lining
    ? [{ kind: "line", to: { x: centre, y: p1.y }, onFold: true }]
    : [...smoothSegments([p39, p38, { ...p6, along: { x: 0, y: -1 } }], "centreBack"), { kind: "line", to: p1, edge: "centreBack" }];
  const draft: PieceDraft = {
    id: lining ? "liningBack" : "back",
    cut: lining ? "fold" : "pair",
    start: { x: centre, y: p1.y },
    outline: [
      ...(lining ? [{ kind: "line" as const, to: p1, edge: "neck" }] : []),
      neck,
      { kind: "line", to: tip, edge: "shoulder" },
      ...armhole,
      { kind: "line", to: waist, edge: "side", continues: true },
      { kind: "line", to: hem, edge: "side" },
      { kind: "line", to: { x: lining ? centre : p39.x, y: hemY }, edge: "hem", isHem: !lining },
      ...centreBack,
    ],
    notches: [],
    guides: fishEyeDart(backDart),
    grainline: { from: { x: p8.x * 0.3, y: p8.y + 4 }, to: { x: p8.x * 0.3, y: hemY - 6 } },
    labelAt: { x: p8.x * 0.55, y: p8.y + (hemY - p8.y) * 0.35 },
    dimensions: [
      { from: { x: 0, y: p8.y }, to: underarm, kind: "quarterChest", value: underarm.x, offset: 0 },
      { from: { x: 0, y: 0 }, to: { x: 0, y: hemY }, kind: "length", value: hemY, offset: -3 },
      { from: p12, to: tip, kind: "shoulder", value: Math.hypot(tip.x - p12.x, tip.y - p12.y), offset: 1.6 },
    ],
  };
  return { ...draft, notches: [notchOnEdge(draft, "armhole", pitchY, 2), notchOnEdge(draft, "side", block.waistY, 1)] };
}
