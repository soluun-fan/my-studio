import type { BlazerBlock, BlazerFitting } from "@/types/blazer";
import type { GarmentSpec, Point } from "@/types/pattern";
import { aldChartFor } from "./aldChartFor";

/** ALD p.20: the close fitting numbers, and the easy fitting ones in the book's brackets (which take half the dart). */
const ADD = {
  close: { depth: 3, backWidth: 1, neck: 0, shoulder: 1.5, bust: 8, frontNeck: 1, frontShoulder: 0.5, chest: 1, cbHem: 0.5, backIn: 1.5, backOut: 1.5, frontIn: 2, frontOut: 1 },
  easy: { depth: 5, backWidth: 3, neck: 0.3, shoulder: 3, bust: 12, frontNeck: 2, frontShoulder: 2, chest: 3.5, cbHem: 1, backIn: 2, backOut: 0.5, frontIn: 2.5, frontOut: 0.5 },
};
/** ALD p.20 armscye: the curve's depth on the bisectors from 8 and 23, by size group (sizes 6–8, 10–14, 16–20, 22–26). */
const CURVE = {
  close: [[2, 1.5], [2.25, 1.75], [2.75, 2.25], [3.25, 2.75]],
  easy: [[2.75, 2.5], [3, 2.75], [3.5, 3.25], [4, 3.75]],
};
/** ALD p.21 standard shaping (diagram): the darts' widths at the waist and how far above the hem they end. */
const DARTS = { back: { width: 2, aboveHem: 7 }, front: { width: 3, belowPoint: 3, aboveHem: 5 } };

const along = (from: Point, to: Point, distance: number): Point => {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  return { x: from.x + ((to.x - from.x) * distance) / length, y: from.y + ((to.y - from.y) * distance) / length };
};

/**
 * The tailored jacket block (ALD p.20, `docs/drafting/jacket-coat-blocks.md`) and its standard fitted shaping (p.21), cm, back and
 * front side by side. Bust, finished length and sleeve are the wearer's; the rest comes from the p.13 chart at that bust (`aldChartFor`).
 * DECISION(D-68): y = 0 is the neck point's level (0); the Size tab's length runs from it to the hem, as on every studio garment.
 */
export function calcBlazerBlock({ measurements: m, style }: GarmentSpec): BlazerBlock {
  const fitting: BlazerFitting = style.fit === "oversized" ? "easy" : "close", add = ADD[fitting], chart = aldChartFor(m.chest);
  const size = 12 + (m.chest - 88) / 2, sizeGroup = size < 9 ? 0 : size < 15 ? 1 : size < 21 ? 2 : 3;
  const dart = fitting === "easy" ? chart.dart / 2 : chart.dart;
  const p1 = { x: 0, y: 1.75 }; // 0–1 = 1.75
  const waistY = p1.y + chart.napeToWaist; // 1–2 = nape to waist
  const hemY = m.length; // 1–3 = finished length (D-68: from the neck point's level)
  const armscyeY = p1.y + chart.armscyeDepth + add.depth; // 1–5 = armscye depth + 3 (5)
  const p6 = { x: 0, y: p1.y + (armscyeY - p1.y) / 2 }; // 1–6 = (1–5)/2
  const y7 = p1.y + chart.armscyeDepth / 4; // 1–7 = armscye depth/4
  const p8 = { x: chart.backWidth / 2 + add.backWidth, y: armscyeY }; // 5–8 = back width/2 + 1 (3)
  const p9 = { x: p8.x, y: p6.y }, p10 = { x: p8.x, y: y7 };
  // VERIFY: 10–11 = 2 is taken up the back width line (11 above 10), which puts the shoulder as low as the bodice block's (p.16).
  const y11 = y7 - 2;
  const p12 = { x: chart.neck / 5 + add.neck, y: 0 }; // 0–12 = neck/5 (+0.3)
  const backShoulder = chart.shoulder + add.shoulder; // 12–13 = shoulder + 1.5 (3), to the line from 11
  const p13 = { x: p12.x + Math.sqrt(backShoulder ** 2 - y11 ** 2), y: y11 };
  // 5–14 = bust/2 + 8 (12): centre front. 14–17 = the back's 0 to the armscye line (+0.5 a size above 14).
  // VERIFY: the doc writes "14–17 = 0–2"; taken from the armscye line as the coat's 3–4 (p.22), 17 is level with 0, raised 0.5 a size.
  const p14 = { x: m.chest / 2 + add.bust, y: armscyeY };
  const y17 = -Math.max(0, (size - 14) / 2) * 0.5;
  const p18 = { x: p14.x - (chart.neck / 5 + add.frontNeck), y: y17 }; // 17–18 = neck/5 + 1 (2)
  const p20 = along(p18, p10, chart.shoulder + dart + add.frontShoulder); // 18–20 on the line 18–10
  const p21 = along(p18, p10, chart.shoulder / 3); // 18–21 = shoulder/3
  const p23 = { x: p14.x - (chart.chest / 2 + dart / 2 + add.chest), y: armscyeY }; // 14–23 = chest/2 + (21–22)/2 + 1 (3.5)
  const p24 = { x: p23.x, y: armscyeY - (armscyeY - (y17 + chart.neck / 5)) / 3 }; // 23–24 = (14–19)/3, 17–19 = neck/5
  const p25 = { x: (p23.x + p14.x) / 2, y: armscyeY }; // 23–25 = (14–23)/2
  // 21–22 = dart on the line 18–10; both legs to 25 made equal by lengthening 25–22 to 25–21 (22 re-marked on its own leg).
  const onLine = along(p18, p10, chart.shoulder / 3 + dart), leg = Math.hypot(p21.x - p25.x, p21.y - p25.y);
  const p22 = along(p25, onLine, leg);
  const p28 = { x: p20.x, y: p20.y + 2 }; // 20–28 = 2 (VERIFY: square down)
  const p29 = { x: p23.x - (p23.x - p8.x) / 2, y: armscyeY }; // 23–29 = (8–23)/2: the side seam
  const p38 = { x: 1.5, y: waistY + 1.5 }; // VERIFY: 2–37 = 1.5 lowers the CB waist (the waistline curves to it), 37–38 = 1.5 in
  const p39 = { x: add.cbHem, y: hemY }; // 3–39 = 0.5 (1)
  const backDartX = p8.x / 2, frontDartTop = p25.y + DARTS.front.belowPoint;
  return {
    fitting, size, sizeGroup, armscyeY, waistY, hemY, p1, p12, p13, p8, p9, p29, p6, p38, p39,
    backWaist: { x: p29.x - add.backIn, y: waistY }, backHem: { x: p29.x + add.backOut, y: hemY },
    // DECISION(D-68): the back dart starts on the armscye line 5–8, midway (the book gives no top).
    backDart: { x: backDartX, top: armscyeY, waist: waistY, bottom: hemY - DARTS.back.aboveHem, width: DARTS.back.width },
    p14, p18, p10, p21, p22, p23, p24, p25, p28,
    frontWaist: { x: p29.x + add.frontIn, y: waistY }, frontHem: { x: p29.x - add.frontOut, y: hemY },
    frontDart: { x: p25.x, top: frontDartTop, waist: waistY, bottom: hemY - DARTS.front.aboveHem, width: DARTS.front.width },
    curveDepth: { back: CURVE[fitting][sizeGroup][0], front: CURVE[fitting][sizeGroup][1] },
    neck: chart.neck,
  };
}
