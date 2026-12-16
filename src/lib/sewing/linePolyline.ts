import type { InternalLine } from "@/types/internalLines";
import type { Point } from "@/types/pattern";
import { segmentPolyline } from "./segmentPolyline";

/** An internal line as one polyline (cm, the piece's own frame), from its start along its path; curves sampled as the outlines. */
export function linePolyline({ start, path }: Pick<InternalLine, "start" | "path">): Point[] {
  const points: Point[] = [start];
  let from = start;
  for (const segment of path) {
    points.push(...segmentPolyline(from, segment).slice(1));
    from = segment.to;
  }
  return points;
}
