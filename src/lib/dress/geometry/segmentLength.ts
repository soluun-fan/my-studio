import { polylineLength } from "@/lib/pattern/polylineLength";
import { sampleCubic } from "@/lib/pattern/sampleCubic";
import type { OutlineSegment, Point } from "@/types/pattern";

/** Length of one outline segment that starts at `from` (cubics sampled finely). */
export function segmentLength(from: Point, segment: OutlineSegment): number {
  if (segment.kind === "line") return Math.hypot(segment.to.x - from.x, segment.to.y - from.y);
  return polylineLength(sampleCubic(from, segment.c1, segment.c2, segment.to, 64));
}
