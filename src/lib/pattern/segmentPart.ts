import type { OutlineSegment, Point } from "@/types/pattern";
import { segmentPolyline } from "@/lib/sewing/segmentPolyline";
import { splitSegmentAt } from "./splitSegmentAt";

/** The curve parameter (0–1) at a share of a cubic's length, measured on the same samples as places on outlines are (`pointOnOutline`). */
function parameterAt(samples: Point[], share: number): number {
  const lengths = samples.slice(1).map((p, k) => Math.hypot(p.x - samples[k].x, p.y - samples[k].y));
  const total = lengths.reduce((sum, length) => sum + length, 0);
  let left = share * total;
  for (const [k, length] of lengths.entries()) {
    if (left <= length) return (k + (length > 0 ? left / length : 0)) / lengths.length;
    left -= length;
  }
  return 1;
}

/**
 * The part of an outline segment (starting at `from`) between two shares of its length, `fromShare` < `toShare` (0–1), tracing
 * exactly the same path: a curve split by de Casteljau, a straight line cut. Edge tags stay; `continues` only on the part that
 * still ends where the segment did.
 */
export function segmentPart(from: Point, segment: OutlineSegment, fromShare: number, toShare: number): { start: Point; part: OutlineSegment } {
  const handles: [Point, Point] | null = segment.kind === "cubic" ? [segment.c1, segment.c2] : null;
  const samples = segmentPolyline(from, segment);
  const [t0, t1] = handles ? [parameterAt(samples, fromShare), parameterAt(samples, toShare)] : [fromShare, toShare];
  const cuts = [t0, t1].filter((t) => t > 0 && t < 1);
  const pieces = splitSegmentAt(from, segment.to, handles, cuts);
  const picked = pieces[t0 > 0 && t0 < 1 ? 1 : 0];
  const { onFold, isHem, edge, continues } = segment;
  const kept: Pick<OutlineSegment, "onFold" | "isHem" | "edge" | "continues"> = {
    ...(onFold !== undefined && { onFold }), ...(isHem !== undefined && { isHem }), ...(edge !== undefined && { edge }),
    ...(continues !== undefined && toShare >= 1 && { continues }),
  };
  const part: OutlineSegment = picked.handles
    ? { ...kept, kind: "cubic", c1: picked.handles[0], c2: picked.handles[1], to: picked.to }
    : { ...kept, kind: "line", to: picked.to };
  return { start: picked.from, part };
}
