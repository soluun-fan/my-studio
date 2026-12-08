import { addCutLine } from "@/lib/dress/allowance/addCutLine";
import { draftCircleSkirt } from "@/lib/dress/modules/skirt/draftCircleSkirt";
import { draftGatheredSkirt } from "@/lib/dress/modules/skirt/draftGatheredSkirt";
import { gatheredFullness } from "@/lib/dress/modules/skirt/gatheredFullness";
import { skirtLength } from "@/lib/dress/modules/skirt/skirtLength";
import { sideSeamNotches } from "@/lib/dress/notches/sideSeamNotches";
import { checkPiece } from "@/lib/dress/validate/checkPiece";
import { checkSeamPairs } from "@/lib/dress/validate/checkSeamPairs";
import { checkNotchPairs } from "@/lib/dress/validate/checkNotchPairs";
import { checkFabricWidth } from "@/lib/dress/validate/checkFabricWidth";
import type { ChartMeasurements } from "@/types/dress";
import type { AssembleResult, DressDesign, DressPattern, DressPiece } from "@/types/dressPattern";

/** GEO circle/dirndl with waist + 10 mm ease (reference skirt-and-dress §6), 35 mm folded zip waistband.
 * D-21: waistband has no overlap; zip closes at the top. Cut one waistband and interface. */
export function assembleSkirt(design: DressDesign, m: ChartMeasurements): AssembleResult {
  if (design.skirt === "straight") return { status: "unsupported", reasons: ["skirt.straight"] };
  const waist = m.waist + 10;
  const q = waist / 4;
  const common = { backWaist: q, frontWaist: q, length: skirtLength(design.length, m), centreBackEdge: "zip" as const, sideEdge: "seam" as const };
  const fullness = design.skirt === "gathered" ? gatheredFullness(design.fabric) : 1;
  const skirt = design.skirt === "gathered" ? draftGatheredSkirt({ ...common, fullness }) : draftCircleSkirt({ ...common, kind: design.skirt });
  const waistband: DressPiece = {
    id: "waistband", start: { x: 0, y: 0 }, cutQty: 1, cutOnFold: false, darts: [], cutLine: [], hemAllowance: 0,
    grainline: { from: { x: 40, y: 35 }, to: { x: waist - 40, y: 35 } },
    outline: [
      { kind: "line", to: { x: waist, y: 0 }, edge: "seam", edgeId: "waistband.facing" },
      { kind: "line", to: { x: waist, y: 70 }, edge: "zip", edgeId: "waistband.zip_right" },
      ...[3, 2, 1, 0].map((n) => ({ kind: "line" as const, to: { x: q * n, y: 70 }, edge: "seam" as const, edgeId: `waistband.quarter_${n}` })),
      { kind: "line", to: { x: 0, y: 0 }, edge: "zip", edgeId: "waistband.zip_left" },
    ],
  };
  const pieces = [skirt.back, skirt.front, waistband].map(addCutLine);
  const pattern: DressPattern = { pieces, notches: sideSeamNotches(pieces, m.waistToHip), seams: [
    { a: "skirt_back.side", b: "skirt_front.side", intendedEase_mm: 0, tolerance_mm: 1 },
    ...[0, 1, 2, 3].map((n) => ({ a: `skirt_${n === 0 || n === 3 ? "back" : "front"}.waist`, b: `waistband.quarter_${n}`, intendedEase_mm: q * (fullness - 1), tolerance_mm: 1 })),
  ] };
  const hipGirth = design.skirt === "gathered" ? waist * fullness : waist + m.waistToHip * Math.PI * (design.skirt === "full_circle" ? 2 : 1);
  return { status: "ok", pattern, checks: [...pieces.flatMap(checkPiece), ...checkSeamPairs(pattern), ...checkNotchPairs(pattern.notches), ...checkFabricWidth(pieces),
    { check: "hip_ease", severity: "error", subject: "skirt", passed: hipGirth >= m.hips + 50, measured_mm: hipGirth - m.hips }] };
}
