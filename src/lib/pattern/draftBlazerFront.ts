import type { BlazerBlock, BlazerFront } from "@/types/blazer";
import type { OutlineSegment, PieceDraft, Point } from "@/types/pattern";
import { blazerArmhole } from "./blazerArmhole";
import { fishEyeDart } from "./fishEyeDart";
import { notchOnEdge } from "./notchOnEdge";

/** DECISION(D-68): buttonholes for 2 cm buttons, 2.3 long on the button line, 0.2 past centre front (`docs/drafting/adaptations.md`). */
const BUTTONHOLE = { length: 2.3, past: 0.2 };

/** Where the line through `a` and `b` meets the line through `c` and `d`. */
const meet = (a: Point, b: Point, c: Point, d: Point): Point => {
  const [u, v] = [{ x: b.x - a.x, y: b.y - a.y }, { x: d.x - c.x, y: d.y - c.y }];
  const t = ((c.x - a.x) * v.y - (c.y - a.y) * v.x) / (u.x * v.y - u.y * v.x);
  return { x: a.x + u.x * t, y: a.y + u.y * t };
};

/**
 * The blazer's front (ALD p.20 with its standard shaping, p.21), cut as a pair, in the front's cm (x from centre front to the side).
 * Shoulder dart 21–25–22 as the block draws it, the front's fish-eye dart from 3 below 25 to 5 above the hem, the rever and gorge of
 * the gents collar (ALDM ch.7 ref. 8, `calcBlazerFront`), the button stand and cut-away front curve. The break line is drawn as a fold
 * guide. Edges: the gorge is `neck` (the under collar's seam), the rever and its top are sewn to the facing as the front edge (`placket`).
 */
export function draftBlazerFront(block: BlazerBlock, front: BlazerFront, pitchY: number): PieceDraft {
  const cf = block.p14.x, mirror = ({ x, y }: Point): Point => ({ x: cf - x, y });
  const [p21, p22, p25, p28, p24, p23, underarm, waist] = [block.p21, block.p22, block.p25, block.p28, block.p24, block.p23, block.p29, block.frontWaist].map(mirror);
  const along = { x: p22.y - p28.y, y: p28.x - p22.x };
  const armhole = blazerArmhole([{ ...p28, along }, { ...p24, along: { x: 0, y: 1 } }], p23, block.curveDepth.front, underarm);
  const [toA, toB, toEnd] = front.hem, { frontCurve } = front;
  const outline: OutlineSegment[] = [
    { kind: "cubic", c1: front.reverC1, c2: front.reverC2, to: front.reverPoint, edge: "rever" },
    { kind: "line", to: front.collarPoint, edge: "reverTop" },
    { kind: "line", to: front.gorgeTop, edge: "neck", continues: true },
    { kind: "line", to: front.neckPoint, edge: "neck" },
    { kind: "line", to: p21, edge: "shoulder" },
    { kind: "line", to: p25, edge: "dart" },
    { kind: "line", to: p22, edge: "dart" },
    { kind: "line", to: p28, edge: "shoulder" },
    ...armhole,
    { kind: "line", to: waist, edge: "side", continues: true },
    { kind: "line", to: front.sideHem, edge: "side" },
    { kind: "cubic", ...toA, edge: "hem", isHem: true, continues: true },
    { kind: "cubic", ...toB, edge: "hem", isHem: true },
    { kind: "cubic", ...toEnd, edge: "facingHem", isHem: true },
    { kind: "cubic", ...frontCurve, edge: "placket", continues: true },
    { kind: "line", to: front.breakPoint, edge: "placket" },
  ];
  const dart = block.frontDart, breakTop = meet(front.breakPoint, front.p7, front.gorgeTop, front.gorgeCf);
  const draft: PieceDraft = {
    id: "front",
    cut: "pair",
    start: front.breakPoint,
    outline,
    notches: [],
    guides: [
      { from: front.breakPoint, to: breakTop },
      ...fishEyeDart({ ...dart, x: cf - dart.x }),
      ...front.buttons.map(({ y }) => ({ from: { x: -BUTTONHOLE.past, y }, to: { x: BUTTONHOLE.length - BUTTONHOLE.past, y } })),
    ],
    grainline: { from: { x: underarm.x * 0.55, y: underarm.y + 4 }, to: { x: underarm.x * 0.55, y: block.hemY - 6 } },
    labelAt: { x: underarm.x * 0.6, y: underarm.y + (block.hemY - underarm.y) * 0.35 },
    dimensions: [
      { from: { x: 0, y: underarm.y }, to: underarm, kind: "quarterChest", value: underarm.x, offset: 0 },
      { from: { x: 0, y: 0 }, to: { x: 0, y: block.hemY }, kind: "length", value: block.hemY, offset: -3 },
      { from: front.neckPoint, to: p28, kind: "shoulder", value: Math.hypot(p21.x - front.neckPoint.x, p21.y - front.neckPoint.y) + Math.hypot(p28.x - p22.x, p28.y - p22.y), offset: 1.6 },
    ],
  };
  return { ...draft, notches: [notchOnEdge(draft, "armhole", pitchY, 1), notchOnEdge(draft, "side", block.waistY, 1)] };
}
