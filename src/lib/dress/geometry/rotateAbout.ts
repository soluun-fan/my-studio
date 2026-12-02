import type { Point } from "@/types/pattern";

/** Rotates `point` about `center` by `angle` radians (positive = clockwise on screen, since y points down). */
export function rotateAbout(point: Point, center: Point, angle: number): Point {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const dx = point.x - center.x;
  const dy = point.y - center.y;
  return { x: center.x + dx * cos - dy * sin, y: center.y + dx * sin + dy * cos };
}
