import type { BlazerBlock, BlazerFront } from "@/types/blazer";
import type { Point } from "@/types/pattern";
import { blazerFrontHem } from "./blazerFrontHem";

/**
 * DECISION(D-68): ALD p.20 adds "the button stand" without a width, and gives no buttons: the men's suit block's are taken (ALDM ch.8
 * 54–56 = 2.5; top buttonhole 1.5 below the waist, the next 10 below it). The rever point sits 1 past centre front on the extended
 * gorge, and the rever edge bows out 1 (ALDM ch.7 ref. 8 leaves the style line "as drawn"). TODO(pattern-maker): style numbers.
 */
const STYLE = { stand: 2.5, topButton: 1.5, buttonGap: 10, reverPast: 1, reverBelly: 1 };
/** ALDM ch.7 ref. 8: 6–7 = 2.5; 8–9 = 2 (1.5 for a break near the waist, 2.5 very high); stand 3, fall 4; 13 2 in from 5. */
const COLLAR = { past: 2.5, spring: 2, stand: 3, fall: 4, pointIn: 2 };

const plus = (a: Point, b: Point, k = 1): Point => ({ x: a.x + b.x * k, y: a.y + b.y * k });
const unit = (from: Point, to: Point): Point => { const length = Math.hypot(to.x - from.x, to.y - from.y); return { x: (to.x - from.x) / length, y: (to.y - from.y) / length }; };
/** The perpendicular of `dir` whose x has the sign `sign`. */
const side = (dir: Point, sign: 1 | -1): Point => (Math.sign(-dir.y) === sign ? { x: -dir.y, y: dir.x } : { x: dir.y, y: -dir.x });
/** Where the line through `a` along `da` meets the line through `b` along `db`. */
const meet = (a: Point, da: Point, b: Point, db: Point): Point => {
  const t = ((b.x - a.x) * db.y - (b.y - a.y) * db.x) / (da.x * db.y - da.y * db.x);
  return plus(a, da, t);
};

/**
 * The blazer's front edge, hem, rever and collar (D-68), in the front's cm: x from centre front (ALD p.20's 14) towards the side seam.
 * The gents collar of ALDM ch.7 ref. 8 drafted on ALD p.20's front: 2 the neck point (18); 2–3 = neck/8 + 1 down; 3–4 = 1.5, across to
 * 5 on centre front, 3–5 extended is the rever line. 7 is 2.5 past the neck point on the extended shoulder line; the break line runs
 * from the break point 1 through 7; 7–8 = back neck + 0.5 on it; 8–9 = 2 square to it; 9–10 = 3 (stand), 9–11 = 4 (fall) square to
 * 7–9; from 10 a line along 7–9 to 12 on the rever line. 13: the collar point, 2 in from 5. VERIFY: 9 swings to the shoulder side and
 * the stand lies on it too (on the other side, the line from 10 would meet the rever line past centre front); 14 is the collar point's
 * foot on the break line taken the fall's width towards centre front (the book leaves it "as drawn").
 */
export function calcBlazerFront(block: BlazerBlock, backNeck: number): BlazerFront {
  const cf = block.p14.x, mirror = ({ x, y }: Point): Point => ({ x: cf - x, y });
  const edgeX = -STYLE.stand;
  const breakPoint = { x: edgeX, y: block.waistY + STYLE.topButton };
  const neckPoint = mirror(block.p18), shoulderLine = unit(mirror(block.p10), neckPoint);
  const gorgeTop = { x: neckPoint.x, y: neckPoint.y + block.neck / 8 + 1 };
  const gorgeCf = { x: 0, y: gorgeTop.y + 1.5 }, gorge = unit(gorgeTop, gorgeCf);
  const p7 = plus(neckPoint, shoulderLine, COLLAR.past);
  const breakLine = unit(breakPoint, p7), toShoulder = side(breakLine, 1);
  const p9 = plus(plus(p7, breakLine, backNeck + 0.5), toShoulder, COLLAR.spring);
  const roll = unit(p7, p9), toStand = side(roll, 1);
  const p10 = plus(p9, toStand, COLLAR.stand), p11 = plus(p9, toStand, -COLLAR.fall);
  const p12 = meet(p10, roll, gorgeTop, gorge);
  const collarPoint = plus(gorgeCf, gorge, -COLLAR.pointIn);
  const onBreak = (collarPoint.x - breakPoint.x) * breakLine.x + (collarPoint.y - breakPoint.y) * breakLine.y;
  const p14 = plus(plus(breakPoint, breakLine, onBreak), toShoulder, -COLLAR.fall);
  const reverPoint = plus(gorgeCf, gorge, STYLE.reverPast);
  // A cubic's handles pushed out 4/3 of the belly bow it out by the belly at its middle.
  const out = side(unit(breakPoint, reverPoint), -1), bow = (STYLE.reverBelly * 4) / 3;
  const reverC1 = plus(plus(breakPoint, { x: (reverPoint.x - breakPoint.x) / 3, y: (reverPoint.y - breakPoint.y) / 3 }), out, bow);
  const reverC2 = plus(plus(breakPoint, { x: (2 * (reverPoint.x - breakPoint.x)) / 3, y: (2 * (reverPoint.y - breakPoint.y)) / 3 }), out, bow);
  const sideHem = mirror(block.frontHem);
  return {
    edgeX, breakPoint, buttons: [breakPoint, { x: 0, y: breakPoint.y + STYLE.buttonGap }].map(({ y }) => ({ x: 0, y })),
    neckPoint, gorgeTop, gorgeCf, collarPoint, reverPoint, reverC1, reverC2, sideHem,
    ...blazerFrontHem(sideHem, edgeX, block.waistY),
    p7, p9, p10, p11, p12, p14,
  };
}
