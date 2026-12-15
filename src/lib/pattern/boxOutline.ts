import type { OutlineSegment, Point } from "@/types/pattern";

/** Where a cubic's handle sits to trace a quarter circle (4 (√2 − 1) / 3). */
const KAPPA = 0.5522847498;

/**
 * The closed outline of a rectangle or an ellipse filling the box from `corner` (top left, cm) `width` × `height` cm (CLO's
 * rectangle and ellipse tools): four straight sides clockwise from the top left, or four quarter arcs from the top.
 */
export function boxOutline(shape: "rectangle" | "ellipse", corner: Point, width: number, height: number): { start: Point; outline: OutlineSegment[] } {
  const { x, y } = corner;
  if (shape === "rectangle") {
    const to = [{ x: x + width, y }, { x: x + width, y: y + height }, { x, y: y + height }, { x, y }];
    return { start: { x, y }, outline: to.map((point) => ({ kind: "line", to: point })) };
  }
  const [rx, ry, cx, cy] = [width / 2, height / 2, x + width / 2, y + height / 2];
  const [kx, ky] = [rx * KAPPA, ry * KAPPA];
  const top = { x: cx, y: cy - ry }, right = { x: cx + rx, y: cy }, bottom = { x: cx, y: cy + ry }, left = { x: cx - rx, y: cy };
  return {
    start: top,
    outline: [
      { kind: "cubic", c1: { x: cx + kx, y: top.y }, c2: { x: right.x, y: cy - ky }, to: right },
      { kind: "cubic", c1: { x: right.x, y: cy + ky }, c2: { x: cx + kx, y: bottom.y }, to: bottom },
      { kind: "cubic", c1: { x: cx - kx, y: bottom.y }, c2: { x: left.x, y: cy + ky }, to: left },
      { kind: "cubic", c1: { x: left.x, y: cy - ky }, c2: { x: cx - kx, y: top.y }, to: top },
    ],
  };
}
