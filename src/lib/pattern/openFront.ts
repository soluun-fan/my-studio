import type { OutlineSegment, PieceDraft, Point } from "@/types/pattern";
import { splitAtX } from "./splitAtX";

/**
 * A half front on the fold cut open all the way down, `half` (cm) beside the centre line, and cut as a pair: a jacket's front, its
 * opening filled by a zip (the front reduced by half the zip's width, ALD p.154 ref. 3) or by button straps half their width past
 * the centre. The outline now starts at the opening's foot: `placket` up to the neck, then the edges as they were.
 */
export function openFront(front: PieceDraft, half: number): PieceDraft {
  const [neck, ...rest] = front.outline.filter(({ onFold }) => !onFold);
  const after = splitAtX(front.start, neck, half), last = rest.at(-1)!;
  const foot: Point = { x: half, y: last.to.y };
  const neckRest: OutlineSegment = after.handles
    ? { kind: "cubic", c1: after.handles[0], c2: after.handles[1], to: after.to, edge: "neck" }
    : { kind: "line", to: after.to, edge: "neck" };
  return { ...front, cut: "pair", start: foot, outline: [{ kind: "line", to: after.from, edge: "placket" }, neckRest, ...rest.slice(0, -1), { ...last, to: foot }] };
}
