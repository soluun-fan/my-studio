import type { PatternCheckResult } from "@/types/dressPattern";

export type PatternStats = {
  pieces: number;
  seamsMatched: number;
  seamsTotal: number;
  checksPassed: number;
  checksTotal: number;
  warnings: number;
};

/** Headline numbers for the canvas strip, counted from the engine's SPEC §8 results. */
export function patternStats(pieceCount: number, checks: PatternCheckResult[]): PatternStats {
  const errors = checks.filter((check) => check.severity === "error");
  const seams = checks.filter((check) => check.check === "seam_pair");
  return {
    pieces: pieceCount,
    seamsMatched: seams.filter((check) => check.passed).length,
    seamsTotal: seams.length,
    checksPassed: errors.filter((check) => check.passed).length,
    checksTotal: errors.length,
    warnings: checks.filter((check) => check.severity === "warning" && !check.passed).length,
  };
}
