import type { OutlineSegment, Point } from "@/types/pattern";
import { polylineLength } from "./polylineLength";
import { sampleCubic } from "./sampleCubic";

/** Length (cm) of one outline segment drawn from `from`: straight, or along its curve. */
export function segmentLength(from: Point, segment: OutlineSegment): number {
  if (segment.kind === "line") return Math.hypot(segment.to.x - from.x, segment.to.y - from.y);
  return polylineLength(sampleCubic(from, segment.c1, segment.c2, segment.to, 48));
}
