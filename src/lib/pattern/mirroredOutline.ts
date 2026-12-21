import type { OutlineSegment, Point } from "@/types/pattern";

/**
 * A piece's outline mirrored left to right (B7, a linked mirror), with its start moved to `at`. Walked backwards, so it keeps the
 * source's winding: segment k of the source is segment n − 1 − k here, run the other way (a point `t` along it is `1 − t` here).
 * Each segment keeps its tags (fold, hem, edge name).
 */
export function mirroredOutline(start: Point, outline: readonly OutlineSegment[], at: Point): { start: Point; outline: OutlineSegment[] } {
  const place = (point: Point): Point => ({ x: at.x - (point.x - start.x), y: at.y + (point.y - start.y) });
  const corners = [start, ...outline.map(({ to }) => to)];
  const mirrored = outline.map((_, k): OutlineSegment => {
    const index = outline.length - 1 - k, segment = outline[index], to = place(corners[index]);
    return segment.kind === "line" ? { ...segment, to } : { ...segment, c1: place(segment.c2), c2: place(segment.c1), to };
  });
  return { start: place(start), outline: mirrored };
}
