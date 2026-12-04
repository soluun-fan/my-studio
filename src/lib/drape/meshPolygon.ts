import Constrainautor from "@kninnug/constrainautor";
import Delaunator from "delaunator";
import type { Point } from "@/types/pattern";

/** Even-odd test: is (x, y) inside the closed polygon? */
const isInside = (polygon: Point[], x: number, y: number) => {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i], b = polygon[j];
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
};

const distanceToEdges = (polygon: Point[], x: number, y: number) => {
  let best = Infinity;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[j], b = polygon[i];
    const dx = b.x - a.x, dy = b.y - a.y;
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(x - a.x - dx * t, y - a.y - dy * t));
  }
  return best;
};

/** Deterministic jitter in [-0.5, 0.5) per lattice node. */
const jitter = (i: number, j: number, salt: number) => {
  const h = Math.imul(i * 73856093 ^ j * 19349663 ^ salt, 2654435761) >>> 0;
  return h / 4294967296 - 0.5;
};

/**
 * Triangle mesh of a flat pattern piece. `boundary` is the piece's outline, already sampled (closed, not repeated);
 * those points come first in the result, in order, so seams can refer to them. Inside, points sit on a slightly
 * jittered triangular lattice `spacing` apart: an irregular mesh has no grid lines for folds to follow.
 */
export function meshPolygon(boundary: Point[], spacing: number): { points: Point[]; triangles: Uint32Array } {
  const points = boundary.slice();
  const xs = boundary.map((p) => p.x), ys = boundary.map((p) => p.y);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const rowStep = (spacing * Math.sqrt(3)) / 2;
  for (let j = 0; minY + j * rowStep < maxY; j++) {
    for (let i = 0; minX + i * spacing < maxX + spacing; i++) {
      const x = minX + (i + (j % 2) * 0.5 + 0.3 * jitter(i, j, 1)) * spacing;
      const y = minY + (j + 0.3 * jitter(i, j, 2)) * rowStep;
      if (isInside(boundary, x, y) && distanceToEdges(boundary, x, y) > 0.6 * spacing) points.push({ x, y });
    }
  }
  const delaunay = Delaunator.from(points, (p) => p.x, (p) => p.y);
  const edges = boundary.map((_, i): [number, number] => [i, (i + 1) % boundary.length]);
  new Constrainautor(delaunay, edges);
  const kept: number[] = [];
  const t = delaunay.triangles;
  for (let k = 0; k < t.length; k += 3) {
    const cx = (points[t[k]].x + points[t[k + 1]].x + points[t[k + 2]].x) / 3;
    const cy = (points[t[k]].y + points[t[k + 1]].y + points[t[k + 2]].y) / 3;
    if (isInside(boundary, cx, cy)) kept.push(t[k], t[k + 1], t[k + 2]);
  }
  return { points, triangles: Uint32Array.from(kept) };
}
