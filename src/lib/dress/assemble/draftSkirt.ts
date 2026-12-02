import { FABRIC_WIDTH_CM } from "@/lib/constants";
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
    const skirt = draftDressSkirt({
      ...edges,
      frame: { cbWaist: parts.cbWaist, cfWaist: parts.cfWaist, hipY: parts.cbHip.y, hemY: parts.cbWaist.y + length },
      bodiceBack: bodice.back,
      bodiceFront: bodice.front,
      backSideWaist: bodice.backSideWaist,
      frontSideWaist: bodice.frontSideWaist,
      backDartX: parts.backDartX,
      frontDartX: parts.frontDartX,
      fitted: design.fit === "fitted",
    });
    // SPEC §7.3: 5 cm total hip ease. The p.30 skirt takes its width from the block (TODO(pattern-maker) p.16).
    const halfHipWidth = parts.cfHip.x - parts.cbHip.x;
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
    return { ...skirt, waistPairs: pairs, warnings: [] };
  }

  const skirt = draftCircleSkirt({ ...edges, kind: design.skirt, backWaist, frontWaist, length });
  const fabricWarning: PatternCheckResult = {
    check: "fabric_width",
    severity: "warning",
    subject: "skirt",
    passed: skirt.outerRadius + cm(1) <= cm(FABRIC_WIDTH_CM),
    measured_mm: skirt.outerRadius,
  };
  return { ...skirt, waistPairs: [pair("back", 0, 1), pair("front", 0, 1)], warnings: [fabricWarning] };
}
