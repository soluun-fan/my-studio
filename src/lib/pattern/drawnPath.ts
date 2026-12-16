import type { OutlineSegment, Point } from "@/types/pattern";
import type { DrawnPoint } from "./drawnOutline";
import { drawnOutline } from "./drawnOutline";

/**
 * The path through points clicked with the internal line tool (B4): closed, the polygon tool's outline (`drawnOutline`); open, the
 * same without the segment back to the start, its end points corners (a curve point's handle needs neighbours on both sides).
 */
export function drawnPath(points: DrawnPoint[], isClosed: boolean): { start: Point; path: OutlineSegment[] } {
  if (isClosed) {
    const { start, outline } = drawnOutline(points);
    return { start, path: outline };
  }
  const ends = points.map((point, k) => (k === 0 || k === points.length - 1 ? { ...point, isCurve: false } : point));
  const { start, outline } = drawnOutline(ends);
  return { start, path: outline.slice(0, -1) };
}
