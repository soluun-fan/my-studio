import type { KheeDrawing, KheeStroke } from "@/types/prints";

/** Grid cells to a mm, and how soft (mm) a line's edge is drawn. */
const CELLS_PER_MM = 8, SOFT = 0.25;
type Mask = { size: number; values: Float32Array };

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** Distance from (x, y) to a stroke's line (round ends), and to its middle only (no ends: where a gap can be cut). */
function distances(stroke: KheeStroke, x: number, y: number, dx: number, dy: number): [number, number] {
  let near = Infinity, side = Infinity;
  const { points } = stroke, count = stroke.isClosed ? points.length : points.length - 1;
  for (let k = 0; k < count; k++) {
    const a = points[k], b = points[(k + 1) % points.length];
    const ax = a.x + dx, ay = a.y + dy, ex = b.x - a.x, ey = b.y - a.y, length2 = ex * ex + ey * ey || 1;
    const t = ((x - ax) * ex + (y - ay) * ey) / length2, along = clamp01(t);
    const d = Math.hypot(x - ax - along * ex, y - ay - along * ey);
    near = Math.min(near, d);
    if (t >= 0 && t <= 1) side = Math.min(side, d);
  }
  return [near, side];
}

function paint(values: Float32Array, size: number, tile: number, stroke: KheeStroke) {
  const reach = stroke.width / 2 + (stroke.halo ?? 0) + SOFT;
  const xs = stroke.points.map(({ x }) => x), ys = stroke.points.map(({ y }) => y);
  for (const dx of [-tile, 0, tile]) for (const dy of [-tile, 0, tile]) {
    const x0 = Math.max(0, Math.floor((Math.min(...xs) + dx - reach) * CELLS_PER_MM)), x1 = Math.min(size - 1, Math.ceil((Math.max(...xs) + dx + reach) * CELLS_PER_MM));
    const y0 = Math.max(0, Math.floor((Math.min(...ys) + dy - reach) * CELLS_PER_MM)), y1 = Math.min(size - 1, Math.ceil((Math.max(...ys) + dy + reach) * CELLS_PER_MM));
    for (let row = y0; row <= y1; row++) for (let column = x0; column <= x1; column++) {
      const [near, side] = distances(stroke, (column + 0.5) / CELLS_PER_MM, (row + 0.5) / CELLS_PER_MM, dx, dy);
      const cover = clamp01((stroke.width / 2 - near) / SOFT + 0.5), cell = row * size + column;
      // A line on top cuts its gap through whatever was drawn before it; others are added to it.
      if (stroke.halo && side <= stroke.width / 2 + stroke.halo) values[cell] = cover;
      else values[cell] = Math.max(values[cell], cover);
    }
  }
}

/** An ornament drawn into a grid of how much of it covers each cell (0 … 1) over one tile, its squares first, then its lines in order. */
export function kheeMask(drawing: KheeDrawing): Mask {
  const size = Math.round(drawing.tileMm * CELLS_PER_MM), values = new Float32Array(size * size);
  for (const rect of drawing.rects ?? []) {
    for (let row = Math.floor(rect.y * CELLS_PER_MM); row < Math.ceil((rect.y + rect.height) * CELLS_PER_MM); row++) {
      for (let column = Math.floor(rect.x * CELLS_PER_MM); column < Math.ceil((rect.x + rect.width) * CELLS_PER_MM); column++) {
        if (row >= 0 && row < size && column >= 0 && column < size) values[row * size + column] = 1;
      }
    }
  }
  for (const stroke of drawing.strokes) paint(values, size, drawing.tileMm, stroke);
  return { size, values };
}
