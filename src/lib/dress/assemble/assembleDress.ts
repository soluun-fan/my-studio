import { addCutLine } from "@/lib/dress/allowance/addCutLine";
import { draftBodiceBlock } from "@/lib/dress/blocks/draftBodiceBlock";
import { draftShapedBodice } from "@/lib/dress/modules/bodice/draftShapedBodice";
import { dressDesignSchema } from "@/lib/dress/schema/dressDesignSchema";
import { sideSeamNotches } from "@/lib/dress/notches/sideSeamNotches";
import { checkNotchPairs } from "@/lib/dress/validate/checkNotchPairs";
import { checkPiece } from "@/lib/dress/validate/checkPiece";
import { checkSeamPairs } from "@/lib/dress/validate/checkSeamPairs";
import type { ChartMeasurements } from "@/types/dress";
import type { AssembleResult, DressPattern } from "@/types/dressPattern";
import { draftSkirt } from "./draftSkirt";

/**
 * SPEC §7.2 assembly for a waist-seam dress: block → sleeveless armhole → waist shaping → skirt matched to the
 * bodice waist → seam allowances → notches → validation. Pure and deterministic; measurements in mm.
 * A design the engine cannot draft is refused with reasons, never guessed (CLAUDE rule 6).
 */
export function assembleDress(designInput: unknown, m: ChartMeasurements): AssembleResult {
  const parsed = dressDesignSchema.safeParse(designInput);
  if (!parsed.success) {
    return { status: "unsupported", reasons: parsed.error.issues.map((issue) => issue.path.join(".")) };
  }
  const design = parsed.data;
  const block = draftBodiceBlock(design.fit, m);
  const centreBackEdge = design.closure === "center_back_zip" ? "zip" : "fold";
  const sideEdge = design.closure === "side_zip" ? "zip" : "seam";

  const bodice = draftShapedBodice(block.parts, design, m.waist);
  const skirt = draftSkirt({ design, m, parts: block.parts, bodice, centreBackEdge, sideEdge });

  const pieces = [bodice.back, bodice.front, skirt.back, skirt.front].map(addCutLine);
  const pattern: DressPattern = {
    pieces,
    notches: sideSeamNotches(pieces, m.waistToHip),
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
    ],
  };

  const checks = [
    ...pattern.pieces.flatMap(checkPiece),
    ...checkSeamPairs(pattern),
    ...checkNotchPairs(pattern.notches),
    ...skirt.warnings,
  ];
  return { status: "ok", pattern, checks };
}
