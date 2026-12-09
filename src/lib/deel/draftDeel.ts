import type { DeelCheck, DeelDraft, DeelInput } from "@/types/deel";
import type { Point } from "@/types/pattern";
import { deelCollar } from "./deelCollar";
import { deelNeck } from "./deelNeck";
import { DEEL_RULES } from "./deelRules";
import { deelSideSeam } from "./deelSideSeam";
import { engerLine } from "./engerLine";
import { quadraticThrough } from "./quadraticThrough";
import { sleeveWidth } from "./sleeveWidth";
import { underarmDepth } from "./underarmDepth";

const towards = (from: Point, to: Point, distance: number): Point => {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  return { x: from.x + ((to.x - from.x) / length) * distance, y: from.y + ((to.y - from.y) / length) * distance };
};

/**
 * Traditional women's deel (мөргүй), quarter block and collar, in mm (docs/drafting/deel.md, source OYU).
 * A = (0, 0) where the centre meets the shoulder fold, x to the side and sleeve, y down. Pure and deterministic.
 */
export function draftDeel({ measurements, options }: DeelInput): DeelDraft {
  const { length, sleeve, bust, hip, neck } = measurements;
  const A = { x: 0, y: 0 };
  const A1 = { x: (bust * 10) / 4 + DEEL_RULES.bodyEase, y: 0 }; // OYU 1:19–1:35
  const A2 = { x: sleeve * 10, y: 0 }; // OYU 2:03, VERIFY: laid off from A
  const B = { x: 0, y: length * 10 + DEEL_RULES.bustLengthAllowance }; // OYU 0:20–0:44
  const C = { x: A1.x, y: underarmDepth(bust) }; // OYU 2:46
  const D = { x: A2.x, y: sleeveWidth(bust) }; // OYU 2:53–3:33
  const C1 = towards(C, D, DEEL_RULES.underarmLeg); // OYU 3:53–4:00
  const C2 = { x: C.x, y: C.y + DEEL_RULES.underarmLeg };
  const C3 = towards(C, { x: (C1.x + C2.x) / 2, y: (C1.y + C2.y) / 2 }, DEEL_RULES.underarmDepth); // OYU 4:08–4:27
  const waistY = options.napeToWaist * 10; // OYU 4:35
  const hipY = waistY + options.waistToHip * 10; // OYU 4:46–4:56

  const flareHem = { x: A1.x + DEEL_RULES.hemFlare, y: B.y }; // OYU 5:03
  const side = deelSideSeam({ c2: C2, flareHem, b: B, waistY, hipY, fitted: options.fittedWaist });
  const neckLines = deelNeck(neck);
  const Z = { x: 0, y: neckLines.frontDepth }; // OYU 7:38–8:12
  const enger = engerLine(Z, options.engerWidth * 10, C2); // OYU 8:12–9:00
  const underarm = quadraticThrough(C2, C3, C1);

  const outline = [
    Z,
    B,
    ...[...side.seam].reverse(),
    ...underarm.slice(1),
    D,
    A2,
    ...neckLines.front.slice(0, -1),
  ];

  const hipNeed = (hip * 10) / 4 + DEEL_RULES.hipEase; // OYU 5:20–5:39
  const checks: DeelCheck[] = [
    { id: "sleeve_past_side", passed: D.x - C.x > 2 * DEEL_RULES.underarmLeg, severity: "error", measured: A2.x, limit: C.x + 2 * DEEL_RULES.underarmLeg },
    { id: "hip_ease", passed: side.hipWidth >= hipNeed && hipY < side.hem.y, severity: "error", measured: side.hipWidth, limit: hipNeed },
    { id: "enger_room", passed: enger.room, severity: "warning" },
    { id: "bust_in_table", passed: bust >= 88 && bust <= 120, severity: "warning", measured: bust * 10 },
  ];

  const sideAt = (y: number) => C2.x + ((side.hem.x - C2.x) * (y - C2.y)) / (side.hem.y - C2.y);
  return {
    points: { A, A1, A2, B, C, C1, C2, C3, D, Z, Z1: enger.z1, H: side.hem },
    outline,
    backNeck: neckLines.back,
    innerNeck: neckLines.inner,
    enger: enger.line,
    guides: [
      { from: A1, to: { x: A1.x, y: B.y } },
      { from: C, to: C1 },
      { from: C, to: C3 },
      { from: { x: 0, y: waistY }, to: { x: sideAt(waistY), y: waistY } },
      { from: { x: 0, y: hipY }, to: { x: sideAt(hipY), y: hipY } },
      { from: { x: A1.x, y: B.y }, to: flareHem },
    ],
    waistY,
    hipY,
    collar: deelCollar(neck),
    checks,
  };
}
