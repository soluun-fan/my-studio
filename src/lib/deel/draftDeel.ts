import type { DeelCheck, DeelDraft, DeelInput } from "@/types/deel";
import type { Point } from "@/types/pattern";
import { deelCollar } from "./deelCollar";
import { deelNeck } from "./deelNeck";
import { deelNeckSeam } from "./deelNeckSeam";
import { polylineLength } from "@/lib/pattern/polylineLength";
import { DEEL_RULES } from "./deelRules";
import { deelSideSeam } from "./deelSideSeam";
import { engerLine } from "./engerLine";
import { quadraticThrough } from "./quadraticThrough";

const towards = (from: Point, to: Point, distance: number): Point => {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  return { x: from.x + ((to.x - from.x) / length) * distance, y: from.y + ((to.y - from.y) / length) * distance };
};

/**
 * Traditional deel base block (дээлний суурь эсгүүр), quarter block and collar, in mm (docs/drafting/deel.md; DT9 p.25
 * Fig. 2.2, DT11 p.97 Fig. 2.1.1). A = (0, 0) where the centre meets the shoulder fold, x to the side and sleeve, y down.
 * Pure and deterministic.
 */
export function draftDeel({ measurements, options }: DeelInput): DeelDraft {
  const { length, sleeve, bust, hip, neck, wrist } = measurements;
  const A = { x: 0, y: 0 };
  const A1 = { x: bust * 2.5 + options.bodyEase * 10, y: 0 }; // DT9 p.25, DT11 p.97: bust ÷ 4 + 3–6 cm
  const A2 = { x: sleeve * 10, y: 0 }; // DT9 p.25: sleeve measured from the nape, laid off from A
  const B = { x: 0, y: length * 10 }; // DT9 p.25, DT11 p.97
  // DT9 p.25: sleeve end = wrist, underarm = wrist + 5 cm; the owner's chart adds С3 (3–5 cm) room to the wrist in both.
  const sleeveEnd = (wrist + options.sleeveEase) * 10;
  const C = { x: A1.x, y: sleeveEnd + DEEL_RULES.underarmBelowWrist };
  const D = { x: A2.x, y: sleeveEnd };
  const C1 = towards(C, D, DEEL_RULES.underarmSleeveLeg);
  const C2 = { x: C.x, y: C.y + DEEL_RULES.underarmSideLeg };
  const C3 = towards(C, { x: (C1.x + C2.x) / 2, y: (C1.y + C2.y) / 2 }, DEEL_RULES.underarmDepth);
  const waistY = options.napeToWaist * 10;
  const hipY = waistY + options.waistToHip * 10;

  const flareX = A1.x + options.hemFlare * 10; // DT9 p.25: 6–10 cm, DT11 p.97: 6–12 cm
  const side = deelSideSeam({ c2: C2, flareX, b: B, waistY, hipY, fitted: options.fittedWaist });
  const neckLines = deelNeck(neck);
  const front = neckLines.front;
  const neckSeam = deelNeckSeam(neckLines.back, front);
  const Z = { x: 0, y: (neck * 10) / 4 + DEEL_RULES.engerDepthAdd }; // DT9 p.25, DT11 p.97: neck ÷ 4 + 1 cm
  const enger = engerLine(Z, neck, C2);
  const underarm = quadraticThrough(C2, C3, C1);

  const outline = [front.at(-1)!, ...side.hemLine, ...[...side.seam].reverse().slice(1), ...underarm.slice(1), D, A2, ...front.slice(0, -1)];

  const hipNeed = (hip * 10) / 4 + DEEL_RULES.hipEase;
  const checks: DeelCheck[] = [
    { id: "sleeve_past_side", passed: D.x - C.x > 2 * DEEL_RULES.underarmSleeveLeg, severity: "error", measured: A2.x, limit: C.x + 2 * DEEL_RULES.underarmSleeveLeg },
    { id: "hip_ease", passed: side.hipWidth >= hipNeed && hipY < side.hem.y, severity: "error", measured: side.hipWidth, limit: hipNeed },
    { id: "enger_room", passed: enger.room, severity: "warning" },
  ];

  const sideAt = (y: number) => C2.x + ((side.hem.x - C2.x) * (y - C2.y)) / (side.hem.y - C2.y);
  return {
    points: { A, A1, A2, B, C, C1, C2, C3, D, Z, Z1: enger.z1, H: side.hem },
    outline,
    backNeck: neckLines.back,
    frontNeck: front,
    neckSeam,
    enger: enger.line,
    guides: [
      { from: A1, to: { x: A1.x, y: B.y } },
      { from: C, to: C1 },
      { from: C, to: C3 },
      { from: enger.z1, to: C2 },
      { from: { x: 0, y: waistY }, to: { x: sideAt(waistY), y: waistY } },
      { from: { x: 0, y: hipY }, to: { x: sideAt(hipY), y: hipY } },
      { from: { x: A1.x, y: B.y }, to: { x: flareX, y: B.y } },
    ],
    waistY,
    hipY,
    collar: deelCollar(neck, { back: polylineLength(neckSeam.back), front: polylineLength(neckSeam.front) }),
    checks,
  };
}
