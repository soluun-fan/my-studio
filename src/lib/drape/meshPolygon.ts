import Constrainautor from "@kninnug/constrainautor";
import Delaunator from "delaunator";
import type { Point } from "@/types/pattern";
import type { InternalMesh } from "@/types/construction";
import { distanceToSegments } from "./distanceToSegments";
import { splitMeshSegments } from "./splitMeshSegments";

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

/** Twice the area (× spacing²) below which a triangle of three outline points is a rounding sliver. */
const SLIVER = 0.02;
/** Share of the spacing a lattice point may move: enough to pick diagonals at random, not to bend the grid lines. */
const JITTER = 0.08;

/** Deterministic jitter in [-0.5, 0.5) per lattice node. */
const jitter = (i: number, j: number, salt: number) => {
  const h = Math.imul(i * 73856093 ^ j * 19349663 ^ salt, 2654435761) >>> 0;
  return h / 4294967296 - 0.5;
};

/**
 * Triangle mesh of a flat pattern piece. `boundary` is the piece's outline, already sampled (closed, not repeated);
 * those points come first in the result, in order, so seams can refer to them. Inside, points sit on a square lattice
 * `spacing` apart, aligned with the grain (x weft, y warp) like Marvelous Designer's quad mesh: hanging cloth folds
 * along the warp, and a triangle mesh can only fold cleanly along its own edges (a triangular lattice has no vertical
 * ones, so its folds lock). The slight jitter randomises which diagonal each square gets, so no direction is favoured.
 */
export function meshPolygon(boundary: Point[], spacing: number, internal?: InternalMesh): { points: Point[]; triangles: Uint32Array } {
  const points = [...boundary, ...internal?.points ?? []];
  const boundaryEdges = boundary.map((_, i): [number, number] => [i, (i + 1) % boundary.length]);
  const edges = internal ? splitMeshSegments(points, [...boundaryEdges, ...internal.segments]) : boundaryEdges;
  const xs = boundary.map((p) => p.x), ys = boundary.map((p) => p.y);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  for (let j = 0; minY + j * spacing < maxY; j++) {
    for (let i = 0; minX + i * spacing < maxX + spacing; i++) {
      const x = minX + (i + JITTER * jitter(i, j, 1)) * spacing;
      const y = minY + (j + JITTER * jitter(i, j, 2)) * spacing;
      if (isInside(boundary, x, y) && distanceToEdges(boundary, x, y) > 0.6 * spacing
        && (!internal || distanceToSegments(points, internal.segments, x, y) > 0.35 * spacing)) points.push({ x, y });
    }
  }
  const delaunay = Delaunator.from(points, (p) => p.x, (p) => p.y);
  const constrainer = new Constrainautor(delaunay);
  for (const [from, to] of edges) {
    // Outline points exactly in line on the hull (a straight edge sampled evenly, like a straight collar's base) leave a triangle of
    // no area there, which Constrainautor reads as the edge running through a point. The edge is already in the mesh then: keep it.
    try { constrainer.constrainOne(from, to); } catch (error) { if (!Number.isFinite(constrainer.findEdge(from, to))) throw error; }
  }
  const kept: number[] = [];
  const t = delaunay.triangles;
  for (let k = 0; k < t.length; k += 3) {
    const [a, b, c] = [points[t[k]], points[t[k + 1]], points[t[k + 2]]];
    // Three nearly collinear outline points can close a sliver of no area along a straight edge (rounding makes the
    // hull a hair concave there). It is not cloth: its two outline edges each keep the interior triangle beside them.
    const isOutlineSliver = t[k] < boundary.length && t[k + 1] < boundary.length && t[k + 2] < boundary.length
      && Math.abs((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)) < SLIVER * spacing * spacing;
    if (!isOutlineSliver && isInside(boundary, (a.x + b.x + c.x) / 3, (a.y + b.y + c.y) / 3)) kept.push(t[k], t[k + 1], t[k + 2]);
  }
  return { points, triangles: Uint32Array.from(kept) };
}
