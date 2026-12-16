import { flattenOutline } from "@/lib/pattern/flattenOutline";
import type { OutlineSegment, Point } from "@/types/pattern";

type Shape = { start: Point; outline: OutlineSegment[] };

/** A closed outline moved so its box's top left corner is at `corner` (cm), curves and all. */
export function shapeMovedTo(shape: Shape, corner: Point): Shape {
  const { points } = flattenOutline(shape.start, shape.outline);
  const by = { x: corner.x - Math.min(...points.map(({ x }) => x)), y: corner.y - Math.min(...points.map(({ y }) => y)) };
  const move = (point: Point): Point => ({ x: Math.round((point.x + by.x) * 100) / 100, y: Math.round((point.y + by.y) * 100) / 100 });
  return {
    start: move(shape.start),
    outline: shape.outline.map((segment) => (segment.kind === "line" ? { ...segment, to: move(segment.to) } : { ...segment, c1: move(segment.c1), c2: move(segment.c2), to: move(segment.to) })),
  };
}
