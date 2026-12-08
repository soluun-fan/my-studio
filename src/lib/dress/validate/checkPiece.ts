import { isSimplePolygon } from "@/lib/dress/geometry/isSimplePolygon";
import { containsPolyline } from "@/lib/dress/geometry/containsPolyline";
import { pointInPolygon } from "@/lib/dress/geometry/pointInPolygon";
import { polygonArea } from "@/lib/dress/geometry/polygonArea";
import { flattenOutline } from "@/lib/pattern/flattenOutline";
import type { DressPiece, PatternCheckResult } from "@/types/dressPattern";
import { isOutlineClosed } from "./isOutlineClosed";
import { worstDartLegDifference } from "./worstDartLegDifference";

/** SPEC §8 "Dart legs" tolerance. */
const DART_LEG_TOLERANCE_MM = 0.5;

/**
 * SPEC §8 per-piece checks: closed outline, cut line (closed, simple, outside the seam line), dart legs,
 * grainline (present and inside the piece).
 */
export function checkPiece(piece: DressPiece): PatternCheckResult[] {
  const seamPolygon = flattenOutline(piece.start, piece.outline).points;
  const cutValid =
    isSimplePolygon(piece.cutLine) && polygonArea(piece.cutLine) >= polygonArea(seamPolygon) - 1e-6 && containsPolyline(piece.cutLine, seamPolygon);
  const grainInside =
    pointInPolygon(piece.grainline.from, seamPolygon) && pointInPolygon(piece.grainline.to, seamPolygon);
  const results: PatternCheckResult[] = [
    { check: "closed_outline", severity: "error", subject: piece.id, passed: isOutlineClosed(piece.start, piece.outline) },
    { check: "cut_line", severity: "error", subject: piece.id, passed: cutValid },
    { check: "grainline", severity: "error", subject: piece.id, passed: grainInside },
  ];
  if (piece.darts.length === 0) return results;

  const worst = worstDartLegDifference(piece.darts);
  return [
    ...results,
    {
      check: "dart_legs",
      severity: "error",
      subject: piece.id,
      passed: Number.isFinite(worst) && worst <= DART_LEG_TOLERANCE_MM,
      measured_mm: worst,
    },
  ];
}
