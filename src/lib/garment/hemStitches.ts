import { resamplePolyline } from "@/lib/drape/resamplePolyline";
import type { MeshedPanel } from "@/types/drape";
import type { Point } from "@/types/pattern";

/** A row of thread on a piece: each point a weighted mix of three points of the piece (its triangle's corners). */
export type ThreadRow = { corners: number[]; weights: number[] };

/** Distance (m) between points along a row. */
const SPACING = 0.004;

function weightsIn({ points, triangles }: MeshedPanel, t: number, x: number, y: number): number[] | null {
  const a = points[triangles[t]], b = points[triangles[t + 1]], c = points[triangles[t + 2]];
  const d = (b.y - c.y) * (a.x - c.x) + (c.x - b.x) * (a.y - c.y);
  if (Math.abs(d) < 1e-14) return null;
  const wa = ((b.y - c.y) * (x - c.x) + (c.x - b.x) * (y - c.y)) / d;
  const wb = ((c.y - a.y) * (x - c.x) + (a.x - c.x) * (y - c.y)) / d;
  return wa >= -1e-9 && wb >= -1e-9 && wa + wb <= 1 + 1e-9 ? [wa, wb, 1 - wa - wb] : null;
}

/** Topstitching of a turned-up hem: one row `distance` metres in from the hem edge, following it whatever its shape. */
export function hemStitches(panel: MeshedPanel, hem: Point[], distance: number): ThreadRow {
  const length = hem.reduce((sum, point, i) => (i ? sum + Math.hypot(point.x - hem[i - 1].x, point.y - hem[i - 1].y) : 0), 0);
  const line = resamplePolyline(hem, Math.ceil(length / SPACING));
  const centre = panel.points.reduce((sum, { x, y }) => ({ x: sum.x + x / panel.points.length, y: sum.y + y / panel.points.length }), { x: 0, y: 0 });
  const row: ThreadRow = { corners: [], weights: [] };
  line.forEach((point, i) => {
    const before = line[Math.max(0, i - 1)], after = line[Math.min(line.length - 1, i + 1)];
    const along = Math.hypot(after.x - before.x, after.y - before.y) || 1;
    let nx = -(after.y - before.y) / along, ny = (after.x - before.x) / along;
    if (nx * (centre.x - point.x) + ny * (centre.y - point.y) < 0) { nx = -nx; ny = -ny; }
    const x = point.x + nx * distance, y = point.y + ny * distance;
    for (let t = 0; t < panel.triangles.length; t += 3) {
      const weights = weightsIn(panel, t, x, y);
      if (!weights) continue;
      row.corners.push(panel.triangles[t], panel.triangles[t + 1], panel.triangles[t + 2]);
      row.weights.push(...weights);
      break;
    }
  });
  return row;
}
