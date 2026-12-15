import type { Dimension, Notch, OutlineSegment, PieceDraft, Point } from "@/types/pattern";
import { outlineVertices } from "./outlineVertices";

const add = (point: Point, by: Point): Point => ({ x: point.x + by.x, y: point.y + by.y });
const near = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y) < 1e-4;

/**
 * A piece with outline points moved by hand (cm offsets by point name, `outlineVertices`). The curves on either side keep their
 * shape near the point (their handles move with it); a point on the fold moves only along it; notches and measured dimensions
 * at the point go with it, the dimensions re-measured. Names the piece does not have are ignored.
 */
export function movedDraft(draft: PieceDraft, moves: Record<string, Point>): PieceDraft {
  let start = draft.start;
  const outline: OutlineSegment[] = draft.outline.map((segment) => ({ ...segment }));
  let notches: Notch[] = draft.notches;
  let dimensions: Dimension[] = draft.dimensions;
  for (const [k, vertex] of outlineVertices(draft).entries()) {
    const move = moves[vertex.name];
    if (!move) continue;
    const by = vertex.isOnFold ? { x: 0, y: move.y } : move;
    // The first point is where the outline starts (and, closed, where its last segment ends).
    if (k === 0) start = add(start, by);
    if (vertex.incoming !== null) {
      const segment = outline[vertex.incoming];
      outline[vertex.incoming] = segment.kind === "cubic" ? { ...segment, to: add(segment.to, by), c2: add(segment.c2, by) } : { ...segment, to: add(segment.to, by) };
    }
    if (vertex.outgoing !== null) {
      const segment = outline[vertex.outgoing];
      if (segment.kind === "cubic") outline[vertex.outgoing] = { ...segment, c1: add(segment.c1, by) };
    }
    notches = notches.map((notch) => (near(notch.at, vertex.at) ? { ...notch, at: add(notch.at, by) } : notch));
    dimensions = dimensions.map((dimension) => {
      const from = near(dimension.from, vertex.at) ? add(dimension.from, by) : dimension.from;
      const to = near(dimension.to, vertex.at) ? add(dimension.to, by) : dimension.to;
      return from === dimension.from && to === dimension.to ? dimension : { ...dimension, from, to, value: Math.hypot(to.x - from.x, to.y - from.y) };
    });
  }
  return { ...draft, start, outline, notches, dimensions };
}
