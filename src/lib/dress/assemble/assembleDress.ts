import { addCutLine } from "@/lib/dress/allowance/addCutLine";
import { draftBodiceBlock } from "@/lib/dress/blocks/draftBodiceBlock";
import { draftShapedBodice } from "@/lib/dress/modules/bodice/draftShapedBodice";
import { dressDesignSchema } from "@/lib/dress/schema/dressDesignSchema";
import { sideSeamNotches } from "@/lib/dress/notches/sideSeamNotches";
import { checkNotchPairs } from "@/lib/dress/validate/checkNotchPairs";
import { checkPiece } from "@/lib/dress/validate/checkPiece";
import { checkSeamPairs } from "@/lib/dress/validate/checkSeamPairs";
import { checkFabricWidth } from "@/lib/dress/validate/checkFabricWidth";
import type { ChartMeasurements } from "@/types/dress";
import type { AssembleResult, DressPattern } from "@/types/dressPattern";
import { draftSkirt } from "./draftSkirt";
import { profileSchema } from "@/lib/dress/schema/profileSchema";
import { assembleSkirt } from "./assembleSkirt";
import { draftSetInSleeve } from "@/lib/dress/modules/sleeve/draftSetInSleeve";
import { sleeveNotches } from "@/lib/dress/notches/sleeveNotches";
import { edgeLength } from "@/lib/dress/pattern/edgeLength";

/**
 * SPEC §7.2 assembly for a waist-seam dress: block → sleeveless armhole → waist shaping → skirt matched to the
 * bodice waist → seam allowances → notches → validation. Pure and deterministic; measurements in mm.
 * A design the engine cannot draft is refused with reasons, never guessed (CLAUDE rule 6).
 */
export function assembleDress(designInput: unknown, m: ChartMeasurements): AssembleResult {
  const profile = profileSchema.safeParse(Object.fromEntries(Object.entries(m).map(([key, value]) => [key, value / 10])));
  if (!profile.success) return { status: "unsupported", reasons: profile.error.issues.map((issue) => `measurements.${issue.path.join(".")}`) };
  const parsed = dressDesignSchema.safeParse(designInput);
  if (!parsed.success) {
    return { status: "unsupported", reasons: parsed.error.issues.map((issue) => issue.path.join(".")) };
  }
  const design = parsed.data;
  if (design.garment === "skirt") return assembleSkirt(design, m);
  const block = draftBodiceBlock(design.fit, m);
  const centreBackEdge = design.closure === "center_back_zip" ? "zip" : "fold";
  const sideEdge = design.closure === "side_zip" ? "zip" : "seam";

  const bodice = draftShapedBodice(block.parts, design, m.waist);
  const skirt = draftSkirt({ design, m, parts: block.parts, bodice, centreBackEdge, sideEdge });

  const sleeve = design.sleeve === "sleeveless" ? null : draftSetInSleeve(bodice.back, bodice.front, m, design.sleeve);
  const pieces = [bodice.back, bodice.front, skirt.back, skirt.front, ...(sleeve ? [sleeve.piece] : [])].map(addCutLine);
  if (pieces.some((piece) => piece.cutLine.some((p) => !Number.isFinite(p.x + p.y)))) {
    return { status: "unsupported", reasons: ["measurements.geometry"] };
  }
  const pattern: DressPattern = {
    pieces,
    notches: [...sideSeamNotches(pieces, m.waistToHip), ...(sleeve ? sleeveNotches(sleeve.piece, bodice.back, bodice.front) : [])],
    seams: [
      {
        a: "bodice_back.shoulder",
        b: "bodice_front.shoulder",
        // ALD p.18: the easy back shoulder is 0.5 cm longer than the front (eased in); p.16 has none.
        intendedEase_mm: design.fit === "fitted" ? 0 : 5,
        tolerance_mm: 1,
      },
      { a: "bodice_back.side", b: "bodice_front.side", intendedEase_mm: 0, tolerance_mm: 1 },
      { a: "skirt_back.side", b: "skirt_front.side", intendedEase_mm: 0, tolerance_mm: 1 },
      ...skirt.waistPairs,
      ...(sleeve ? [
        { a: "sleeve.front_underarm", b: "sleeve.back_underarm", intendedEase_mm: 0, tolerance_mm: 1 },
        { a: "sleeve.cap_back", b: "bodice_back.armhole", intendedEase_mm: 12, tolerance_mm: 1 },
        { a: "sleeve.cap_front", b: "bodice_front.armhole", intendedEase_mm: 8, tolerance_mm: 1 },
      ] : []),
    ],
  };

  const checks = [
    ...pattern.pieces.flatMap(checkPiece),
    ...checkSeamPairs(pattern),
    ...checkNotchPairs(pattern.notches),
    ...skirt.warnings,
    ...checkFabricWidth(pieces),
    ...(sleeve ? [...sleeve.checks, { check: "sleeve_cap_ease" as const, severity: "error" as const, subject: "sleeve",
      passed: Math.abs((edgeLength(sleeve.piece, "sleeve.cap_back") + edgeLength(sleeve.piece, "sleeve.cap_front")) - sleeve.armhole - 20) <= 1,
      measured_mm: (edgeLength(sleeve.piece, "sleeve.cap_back") + edgeLength(sleeve.piece, "sleeve.cap_front")) - sleeve.armhole },
      ...(design.sleeve === "long" ? [{
        check: "sleeve_wrist_opening" as const,
        severity: "error" as const,
        subject: "sleeve",
        passed: Math.abs(edgeLength(sleeve.piece, "sleeve.hem") - m.wrist) <= 1,
        measured_mm: edgeLength(sleeve.piece, "sleeve.hem") - m.wrist,
      }] : [])] : []),
  ];
  return { status: "ok", pattern, checks };
}
