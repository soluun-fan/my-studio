import type { OutlineSegment, PieceDraft, Point } from "@/types/pattern";
import { outlineVertices } from "./outlineVertices";
import type { OutlineVertex } from "./outlineVertices";

/** One segment of a piece's outline with where it starts and the corner points at its two ends. */
export type OutlineSegmentAt = { index: number; from: Point; segment: OutlineSegment; start: OutlineVertex; end: OutlineVertex };

/** The segments of a piece's outline (cm, the piece's own frame), each with its start point and its two end corners. */
export function outlineSegments(draft: PieceDraft): OutlineSegmentAt[] {
  const vertices = outlineVertices(draft);
  let from = draft.start;
  return draft.outline.map((segment, index) => {
    const at = { index, from, segment, start: vertices[index], end: vertices[(index + 1) % vertices.length] };
    from = segment.to;
    return at;
  });
}
