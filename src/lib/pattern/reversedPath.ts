import type { OutlineSegment, Point } from "@/types/pattern";

/** A path (start and segments) walked the other way: the same points, curves with their handles swapped. Edge tags are dropped. */
export function reversedPath(start: Point, path: readonly OutlineSegment[]): { start: Point; path: OutlineSegment[] } {
  const froms = [start, ...path.slice(0, -1).map(({ to }) => to)];
  const reversed = path.map((segment, k): OutlineSegment => (segment.kind === "line"
    ? { kind: "line", to: froms[k] }
    : { kind: "cubic", c1: segment.c2, c2: segment.c1, to: froms[k] })).reverse();
  return { start: path.at(-1)?.to ?? start, path: reversed };
}
