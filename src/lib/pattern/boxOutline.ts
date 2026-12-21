import type { OutlineSegment, Point } from "@/types/pattern";

/**
 * The closed outline of a rectangle filling the box from `corner` (top left, cm) `width` × `height` cm (CLO's rectangle
 * tool): four straight sides clockwise from the top left.
 */
export function boxOutline(corner: Point, width: number, height: number): { start: Point; outline: OutlineSegment[] } {
  const { x, y } = corner;
  const to = [{ x: x + width, y }, { x: x + width, y: y + height }, { x, y: y + height }, { x, y }];
  return { start: { x, y }, outline: to.map((point) => ({ kind: "line", to: point })) };
}
