import type { BlockPiece, ValidationResult } from "@/types/dress";
import { worstDartLegDifference } from "./worstDartLegDifference";

/** SPEC §8 "Dart legs": both legs of every dart are equal within ±0.5 mm. */
const DART_LEG_TOLERANCE_MM = 0.5;

/** Reports the worst dart on the block piece. */
export function checkDartLegs(piece: BlockPiece): ValidationResult {
  const worst = worstDartLegDifference(piece.darts);
  return {
    check: "dart_legs",
    severity: "error",
    pieceId: piece.id,
    passed: Number.isFinite(worst) && worst <= DART_LEG_TOLERANCE_MM,
    measured_mm: worst,
  };
}
