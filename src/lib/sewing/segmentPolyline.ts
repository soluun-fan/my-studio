import { sampleCubic } from "@/lib/pattern/sampleCubic";
import type { OutlineSegment, Point } from "@/types/pattern";

/** Samples per curved segment, as the drape's edges (`pieceEdges`). */
const CURVE_STEPS = 48;

/** One outline segment as a polyline (cm), from the point it starts at. */
export function segmentPolyline(from: Point, segment: OutlineSegment): Point[] {
  return segment.kind === "line" ? [from, segment.to] : sampleCubic(from, segment.c1, segment.c2, segment.to, CURVE_STEPS);
}
