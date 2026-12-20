import type { Point } from "@/types/pattern";
import { polylineLength } from "./polylineLength";
import { sampleCubic } from "./sampleCubic";
import { splitSegmentAt, type SegmentPart } from "./splitSegmentAt";

/** A cubic cut where `fromEnd` cm of it are left before its end (found by bisection): the part before and the part after. */
export function splitCubicFromEnd(from: Point, c1: Point, c2: Point, to: Point, fromEnd: number): [SegmentPart, SegmentPart] {
  const tailLength = (t: number) => {
    const [, tail] = splitSegmentAt(from, to, [c1, c2], [t]);
    return polylineLength(sampleCubic(tail.from, tail.handles![0], tail.handles![1], tail.to, 32));
  };
  let low = 0.001, high = 0.999;
  for (let i = 0; i < 40; i++) {
    const mid = (low + high) / 2;
    if (tailLength(mid) > fromEnd) low = mid;
    else high = mid;
  }
  const [head, tail] = splitSegmentAt(from, to, [c1, c2], [(low + high) / 2]);
  return [head, tail];
}
