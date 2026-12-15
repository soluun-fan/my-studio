import type { OutlineSegment, Point } from "@/types/pattern";

type Shape = { start: Point; outline: OutlineSegment[] };

const across = ({ x, y }: Point): Point => ({ x: 0 - x, y });

/**
 * A closed outline mirrored left to right (CLO's mirror paste), still running the same way round: mirroring turns a path
 * over, so it is walked backwards from the end, each curve with its two handles swapped.
 */
export function mirroredShape({ start, outline }: Shape): Shape {
  const ends = [start, ...outline.map((segment) => segment.to)];
  const back: OutlineSegment[] = outline.map((_, k) => {
    const index = outline.length - 1 - k, segment = outline[index], to = across(ends[index]);
    return segment.kind === "line" ? { kind: "line", to } : { kind: "cubic", c1: across(segment.c2), c2: across(segment.c1), to };
  });
  return { start: across(ends[outline.length]), outline: back };
}
