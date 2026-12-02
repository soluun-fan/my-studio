import { distance } from "@/lib/dress/geometry/distance";
import { isSimplePolygon } from "@/lib/dress/geometry/isSimplePolygon";
import { flattenOutline } from "@/lib/pattern/flattenOutline";
import type { OutlineSegment, Point } from "@/types/pattern";

/** Tolerance for "the outline ends where it started", in mm. */
const CLOSE_TOLERANCE_MM = 0.01;

/** SPEC §8 "Closed outlines": the seam line ends at its start and never crosses itself. */
export function isOutlineClosed(start: Point, outline: OutlineSegment[]): boolean {
  const end = outline[outline.length - 1]?.to;
  if (end === undefined || distance(end, start) > CLOSE_TOLERANCE_MM) return false;
  return isSimplePolygon(flattenOutline(start, outline).points);
}
