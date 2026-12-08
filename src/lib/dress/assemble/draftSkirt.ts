import { cm } from "@/lib/dress/geometry/cm";
import { draftCircleSkirt } from "@/lib/dress/modules/skirt/draftCircleSkirt";
import { draftDressSkirt } from "@/lib/dress/modules/skirt/draftDressSkirt";
import { draftGatheredSkirt } from "@/lib/dress/modules/skirt/draftGatheredSkirt";
import { gatheredFullness } from "@/lib/dress/modules/skirt/gatheredFullness";
import { skirtLength } from "@/lib/dress/modules/skirt/skirtLength";
import { edgeLength } from "@/lib/dress/pattern/edgeLength";
import type { BodiceParts, ChartMeasurements } from "@/types/dress";
import type { DressDesign, DressPiece, EdgeKind, PatternCheckResult, SeamPair } from "@/types/dressPattern";
import type { Point } from "@/types/pattern";

type DraftSkirtInput = {
  design: DressDesign;
  m: ChartMeasurements;
  parts: BodiceParts;
  bodice: { back: DressPiece; front: DressPiece; backSideWaist: Point; frontSideWaist: Point };
  centreBackEdge: EdgeKind;
  sideEdge: EdgeKind;
};

/** Skirt module for a waist-seam dress (SPEC §7.2 order: skirt matched to the final bodice waist). */
export function draftSkirt(input: DraftSkirtInput): {
  back: DressPiece;
  front: DressPiece;
  waistPairs: SeamPair[];
  warnings: PatternCheckResult[];
} {
  const { design, m, parts, bodice } = input;
  const length = skirtLength(design.length, m);
  const backWaist = edgeLength(bodice.back, "bodice_back.waist");
  const frontWaist = edgeLength(bodice.front, "bodice_front.waist");
  const edges = { centreBackEdge: input.centreBackEdge, sideEdge: input.sideEdge };
  const pair = (side: "back" | "front", intendedEase: number, tolerance: number): SeamPair => ({
    a: `skirt_${side}.waist`,
    b: `bodice_${side}.waist`,
    intendedEase_mm: intendedEase,
    tolerance_mm: tolerance,
  });

  if (design.skirt === "straight") {
    // D-23: hip width must come from hips, independently of the bust-based bodice frame.
    // ALD p.16 hip check / SPEC §7.3: at least 5 cm total hip ease.
    const halfHipWidth = Math.max((m.hips + cm(5)) / 2, backWaist + frontWaist + cm(1));
    const frontShift = halfHipWidth - (parts.cfWaist.x - parts.cbWaist.x);
    const skirt = draftDressSkirt({
      ...edges,
      frame: { cbWaist: parts.cbWaist, cfWaist: { ...parts.cfWaist, x: parts.cfWaist.x + frontShift }, hipY: parts.cbHip.y, hemY: parts.cbWaist.y + length },
      bodiceBack: bodice.back,
      bodiceFront: bodice.front,
      backSideWaist: bodice.backSideWaist,
      frontSideWaist: { ...bodice.frontSideWaist, x: bodice.frontSideWaist.x + frontShift },
      backDartX: parts.backDartX,
      frontDartX: parts.frontDartX + frontShift,
      fitted: design.fit === "fitted",
    });
    // SPEC §7.3: 5 cm total hip ease. The p.30 skirt takes its width from the block (TODO(pattern-maker) p.16).
    const hipEase = halfHipWidth - m.hips / 2;
    const hipWarning: PatternCheckResult = {
      check: "hip_ease",
      severity: "warning",
      subject: "skirt",
      passed: hipEase >= cm(2.5),
      measured_mm: hipEase * 2,
    };
    return { ...skirt, waistPairs: [pair("back", 0, 2), pair("front", 0, 2)], warnings: [hipWarning] };
  }

  if (design.skirt === "gathered") {
    const fullness = gatheredFullness(design.fabric);
    const skirt = draftGatheredSkirt({ ...edges, backWaist, frontWaist, fullness, length });
    const pairs = [pair("back", backWaist * (fullness - 1), 1), pair("front", frontWaist * (fullness - 1), 1)];
    const hipEase = 2 * (backWaist + frontWaist) * fullness - m.hips;
    return { ...skirt, waistPairs: pairs, warnings: [{ check: "hip_ease", severity: "error", subject: "skirt", passed: hipEase >= 50, measured_mm: hipEase }] };
  }

  const skirt = draftCircleSkirt({ ...edges, kind: design.skirt, backWaist, frontWaist, length });
  return { ...skirt, waistPairs: [pair("back", 0, 1), pair("front", 0, 1)], warnings: [] };
}
