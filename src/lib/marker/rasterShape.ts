import type { Point } from "@/types/pattern";

/**
 * A shape on the nesting grid: for each row (across the fabric) the spans of cells it takes, [start, end) along it; its size
 * in cells; and where cell (0, 0)'s corner is in the shape's own cm.
 */
export type RasterShape = { rows: [number, number][][]; columns: number; origin: Point };

/** Distance from p to the segment a–b. */
function toSegment(p: Point, a: Point, b: Point): number {
  const ex = b.x - a.x, ey = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * ex + (p.y - a.y) * ey) / (ex * ex + ey * ey || 1)));
  return Math.hypot(p.x - a.x - ex * t, p.y - a.y - ey * t);
}

function inside(p: Point, polygon: Point[]): boolean {
  let isIn = false;
  for (let k = 0, j = polygon.length - 1; k < polygon.length; j = k++) {
    const a = polygon[k], b = polygon[j];
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) isIn = !isIn;
  }
  return isIn;
}

/**
 * Puts polygons on a grid of `cell` cm (plan I5), conservatively: a cell is taken if the shape reaches into it at all, or
 * comes within `margin` cm of it, so two shapes on cells that do not overlap never overlap, and stand at least `margin`
 * apart from what they meet.
 */
export function rasterShape(polygons: Point[][], cell: number, margin: number): RasterShape {
  const all = polygons.flat();
  const reach = margin + cell * Math.SQRT1_2;
  const minX = Math.min(...all.map((p) => p.x)) - reach, minY = Math.min(...all.map((p) => p.y)) - reach;
  const columns = Math.ceil((Math.max(...all.map((p) => p.x)) + reach - minX) / cell);
  const rowCount = Math.ceil((Math.max(...all.map((p) => p.y)) + reach - minY) / cell);
  const rows: [number, number][][] = [];
  for (let r = 0; r < rowCount; r++) {
    const spans: [number, number][] = [];
    let open = -1;
    for (let c = 0; c <= columns; c++) {
      const centre = { x: minX + (c + 0.5) * cell, y: minY + (r + 0.5) * cell };
      const taken = c < columns && polygons.some((polygon) =>
        inside(centre, polygon) || polygon.some((a, k) => toSegment(centre, a, polygon[(k + 1) % polygon.length]) < reach));
      if (taken && open < 0) open = c;
      if (!taken && open >= 0) {
        spans.push([open, c]);
        open = -1;
      }
    }
    rows.push(spans);
  }
  return { rows, columns, origin: { x: minX, y: minY } };
}
