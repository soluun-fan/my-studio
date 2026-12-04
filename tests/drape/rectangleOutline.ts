import { resamplePolyline } from "@/lib/drape/resamplePolyline";
import type { Point } from "@/types/pattern";

/** A width × height rectangle's outline sampled at about `spacing`, as pattern pieces are (corners kept, not repeated). */
export function rectangleOutline(x0: number, y0: number, width: number, height: number, spacing: number): Point[] {
  const corners = [{ x: x0, y: y0 }, { x: x0 + width, y: y0 }, { x: x0 + width, y: y0 + height }, { x: x0, y: y0 + height }];
  return corners.flatMap((corner, k) => {
    const next = corners[(k + 1) % 4];
    const side = resamplePolyline([corner, next], Math.max(1, Math.round(Math.hypot(next.x - corner.x, next.y - corner.y) / spacing)));
    return side.slice(0, -1);
  });
}
