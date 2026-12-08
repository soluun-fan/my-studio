import { edgeLength } from "@/lib/dress/pattern/edgeLength";
import type { DressPattern, PatternCheckResult } from "@/types/dressPattern";

/** SPEC §8 "Seam pair length": |len(a) − len(b) − intendedEase| ≤ tolerance, per pair. */
export function checkSeamPairs(pattern: DressPattern): PatternCheckResult[] {
  const lengthOf = (edgeId: string) => {
    const piece = pattern.pieces.find((candidate) => edgeId.startsWith(`${candidate.id}.`));
    return piece ? edgeLength(piece, edgeId) : Number.NaN;
  };

  return pattern.seams.map((pair) => {
    const mismatch = Math.abs(lengthOf(pair.a) - lengthOf(pair.b) - pair.intendedEase_mm);
    return {
      check: "seam_pair",
      severity: "error",
      subject: `${pair.a} ↔ ${pair.b}`,
      passed: Number.isFinite(mismatch) && mismatch <= pair.tolerance_mm,
      measured_mm: mismatch,
    };
  });
}
