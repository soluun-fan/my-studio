import { polylineLength } from "@/lib/pattern/polylineLength";
import type { Point } from "@/types/pattern";

/** Steps along a fastening mark inside a piece: the same count an outline edge of that length gets in `cutGarment`. */
export function markSegments(points: Point[], spacing: number): number {
  return Math.max(1, Math.ceil(polylineLength(points) / spacing - 1e-6));
}
