import { FABRIC_WIDTH_CM } from "@/lib/constants";
import type { DressPiece, PatternCheckResult } from "@/types/dressPattern";

/** A half-pattern on the fold needs twice its width on opened fabric. Grain stays parallel to the selvedge. */
export function checkFabricWidth(pieces: DressPiece[]): PatternCheckResult[] {
  return pieces.map((piece) => {
    const xs = piece.cutLine.map((p) => p.x);
    const required = (Math.max(...xs) - Math.min(...xs)) * (piece.cutOnFold ? 2 : 1);
    return { check: "fabric_width", severity: "warning", subject: piece.id, passed: required <= FABRIC_WIDTH_CM * 10, measured_mm: required };
  });
}
