import type { Notch, PatternCheckResult } from "@/types/dressPattern";

/** SPEC §8 "Notches": every notch has a partner at the same distance along the paired edge (±1 mm). */
const NOTCH_TOLERANCE_MM = 1;

export function checkNotchPairs(notches: Notch[]): PatternCheckResult[] {
  return notches.map((notch) => {
    const partners = notches.filter((other) => other.edgeId === notch.partnerEdgeId && other.partnerEdgeId === notch.edgeId);
    const closest = Math.min(...partners.map((other) => Math.abs(notch.distance_mm - other.distance_mm - (notch.intendedEase_mm ?? 0))));
    return {
      check: "notch_pair",
      severity: "error",
      subject: `${notch.edgeId} ↔ ${notch.partnerEdgeId}`,
      passed: Number.isFinite(closest) && closest <= NOTCH_TOLERANCE_MM,
      measured_mm: Number.isFinite(closest) ? closest : undefined,
    };
  });
}
