import type { Closure } from "@/types/collar";
import type { OutlineSegment, PieceDraft, Point } from "@/types/pattern";
import { COLLAR_CM } from "./collarSizes";
import { splitSegmentAt } from "./splitSegmentAt";

/** The parameter (0–1) where a neck segment from the centre (x = 0) reaches `x`; its x grows along it. */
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

/**
 * A half front (on the fold, centre front at x = 0) with the polo's opening cut at centre front (ALDM ch.3 ref. 2): half its
 * width across and its depth down from the neck. The outline now starts at the opening's foot on the fold: `placketBase` across,
 * `placket` up its side to the neckline, then the rest of the neckline as before. A quarter zip's opening is narrower and deeper (D-53).
 */
export function withPlacketOpening(front: PieceDraft, closure?: Closure): PieceDraft {
  const [neck, ...rest] = front.outline;
  const half = (closure === "zip" ? COLLAR_CM.zipWidth : COLLAR_CM.placketWidth) / 2;
  const foot: Point = { x: 0, y: front.start.y + (closure === "zip" ? COLLAR_CM.zipDepth : COLLAR_CM.placketDepth) };
  const handles = neck.kind === "cubic" ? ([neck.c1, neck.c2] as [Point, Point]) : null;
  const [, after] = splitSegmentAt(front.start, neck.to, handles, [tAtX(front.start, neck, half)]);
  const neckRest: OutlineSegment = after.handles
    ? { kind: "cubic", c1: after.handles[0], c2: after.handles[1], to: after.to, edge: "neck" }
    : { kind: "line", to: after.to, edge: "neck" };
  const fold = rest.at(-1)!;
  return {
    ...front,
    start: foot,
    outline: [
      { kind: "line", to: { x: half, y: foot.y }, edge: "placketBase" },
      { kind: "line", to: after.from, edge: "placket" },
      neckRest,
      ...rest.slice(0, -1),
      { ...fold, to: foot },
    ],
  };
}
