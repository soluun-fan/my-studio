import type { OutlineSegment, PieceDraft, Point } from "@/types/pattern";

export type OutlineVertex = {
  /** Stable across re-drafting: the edges the point joins (`neck>shoulder`), numbered when a pair repeats. */
  name: string;
  at: Point;
  /** Index in the outline of the segment ending here, and of the one starting here (null at an open outline's ends). */
  incoming: number | null;
  outgoing: number | null;
  /** On the fold, the point may only move along it. */
  isOnFold: boolean;
};

const near = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y) < 1e-4;
const labelOf = (segment: OutlineSegment, k: number) => segment.edge ?? (segment.onFold ? "fold" : segment.isHem ? "hem" : `s${k}`);

/**
 * The corner points of a piece's outline (cm, the piece's own frame): where its segments meet, named by the edges they join (or
 * by `pointNames`, once outline edits are applied, so drafted points keep their names beside added ones).
 */
export function outlineVertices(draft: PieceDraft): OutlineVertex[] {
  const { outline, start } = draft;
  const n = outline.length;
  const isClosed = n > 0 && near(outline[n - 1].to, start);
  const count = isClosed ? n : n + 1;
  const seen = new Map<string, number>();
  return Array.from({ length: count }, (_, k) => {
    const incoming = k > 0 ? k - 1 : isClosed ? n - 1 : null;
    const outgoing = k < n ? k : null;
    const base = `${incoming === null ? "start" : labelOf(outline[incoming], incoming)}>${outgoing === null ? "end" : labelOf(outline[outgoing], outgoing)}`;
    const repeat = (seen.get(base) ?? 0) + 1;
    seen.set(base, repeat);
    const isOnFold = Boolean((incoming !== null && outline[incoming].onFold) || (outgoing !== null && outline[outgoing].onFold));
    const name = draft.pointNames?.[k] ?? (repeat > 1 ? `${base}#${repeat}` : base);
    return { name, at: k === 0 ? start : outline[k - 1].to, incoming, outgoing, isOnFold };
  });
}
