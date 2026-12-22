import { SEAM_MATCH_TOLERANCE_CM } from "@/lib/constants";
import { draftKindPattern } from "@/lib/pattern/draftKindPattern";
import { editedPattern } from "@/lib/pattern/editedPattern";
import type { GarmentSpec } from "@/types/pattern";

const mismatchOf = (spec: GarmentSpec) => editedPattern(draftKindPattern(spec), spec.pointMoves ?? {}, spec.pieceScales, spec.outlineEdits).seamMismatch;

/**
 * Whether the seams sewn together still match after a clay drag moved outline corners (D-69): front and back shoulder and side
 * seams no further apart than the status bar allows, or no further apart than they were.
 */
export function claySeamsHold(before: GarmentSpec, after: GarmentSpec): boolean {
  return mismatchOf(after) <= Math.max(SEAM_MATCH_TOLERANCE_CM, mismatchOf(before)) + 1e-6;
}
