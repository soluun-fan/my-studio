import { cutPolyline } from "@/lib/garment/cutPolyline";
import type { SeamSide } from "@/types/sewing";
import type { OutlineSegment, Point } from "@/types/pattern";
import { segmentPolyline } from "./segmentPolyline";

/** The part of a polyline between two shares of its length (0 ≤ from ≤ to ≤ 1). */
function between(points: Point[], from: number, to: number): Point[] {
  if (to - from >= 1 - 1e-9) return points;
  const shares = [from, to - from, 1 - to].map((share) => Math.max(share, 1e-9));
  return cutPolyline(points, shares)[1];
}

/**
 * The points (cm, the piece's own frame) along a seam side's span, in the order it is sewn: from `from` to `to`, walking the
 * outline forwards, or backwards when `isBackwards`, round the corner where the outline closes if need be.
 */
export function spanPoints(start: Point, outline: readonly OutlineSegment[], side: Pick<SeamSide, "from" | "to" | "isBackwards">): Point[] {
  const segments: Point[][] = [];
  let at = start;
  for (const segment of outline) { segments.push(segmentPolyline(at, segment)); at = segment.to; }
  const count = segments.length;
  if (!count) return [];
  // Walk forwards from the earlier end to the later one; a backwards side is the same walk reversed.
  const [first, last] = side.isBackwards ? [side.to, side.from] : [side.from, side.to];
  const isWhole = first.segment === last.segment && first.at === last.at;
  const steps = isWhole ? count : ((last.segment - first.segment + count) % count) + (last.at < first.at && last.segment === first.segment ? count : 0);
  const walked: Point[] = [];
  for (let k = 0; k <= steps; k++) {
    const index = (first.segment + k) % count;
    const from = k === 0 ? first.at : 0, to = k === steps ? (isWhole ? first.at : last.at) : 1;
    if (to <= from && !(k === 0 && k === steps)) continue;
    const part = between(segments[index], from, Math.max(from, to));
    walked.push(...(walked.length ? part.slice(1) : part));
  }
  return side.isBackwards ? walked.reverse() : walked;
}

