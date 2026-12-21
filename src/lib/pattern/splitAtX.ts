import type { OutlineSegment, Point } from "@/types/pattern";
import { splitSegmentAt, type SegmentPart } from "./splitSegmentAt";

/** The parameter (0–1) where a segment from the centre (x = 0) reaches `x`; its x grows along it. */
function tAtX(from: Point, segment: OutlineSegment, x: number): number {
  const xAt = (t: number) => {
    if (segment.kind === "line") return from.x + (segment.to.x - from.x) * t;
    const u = 1 - t;
    return u * u * u * from.x + 3 * u * u * t * segment.c1.x + 3 * u * t * t * segment.c2.x + t * t * t * segment.to.x;
  };
  let low = 0, high = 1;
  for (let k = 0; k < 40; k++) { const mid = (low + high) / 2; if (xAt(mid) < x) low = mid; else high = mid; }
  return (low + high) / 2;
}

/** The part of a segment past `x` (cm), for one that starts at the centre line and runs away from it: a neckline cut open beside the centre. */
export function splitAtX(from: Point, segment: OutlineSegment, x: number): SegmentPart {
  const handles = segment.kind === "cubic" ? ([segment.c1, segment.c2] as [Point, Point]) : null;
  return splitSegmentAt(from, segment.to, handles, [tAtX(from, segment, x)])[1];
}
