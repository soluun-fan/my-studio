import type { SurfacePatch, SurfacePoint } from "@/types/flatten";
import type { CuttableMesh } from "./CuttableMesh";

/** Below this barycentric weight a pen point is taken to lie on the edge (or, both other weights small, on the corner). */
const SNAP = 0.02;

/** Barycentric weights of `at` in triangle (a, b, c), by areas of the sub-triangles projected on the triangle's plane. */
function weightsIn(mesh: CuttableMesh, triangle: number, at: [number, number, number]): [number, number, number] {
  const [a, b, c] = mesh.corners(triangle).map((p) => mesh.point(p));
  const sub = (p: number[], q: number[]) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
  const cross = (u: number[], v: number[]) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const dot = (u: number[], v: number[]) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  const normal = cross(sub(b, a), sub(c, a));
  const whole = dot(normal, normal) || 1e-30;
  const wa = dot(cross(sub(b, at), sub(c, at)), normal) / whole, wb = dot(cross(sub(c, at), sub(a, at)), normal) / whole;
  return [wa, wb, 1 - wa - wb];
}

/**
 * Puts a pen point (given on the original surface) into the mesh as a point of its own and returns it: an existing corner if
 * the pen point is on one, a split edge if it is on an edge, else its triangle split in three. Works after earlier splits:
 * it looks among the triangles cut from the pen point's original triangle.
 */
export function insertSurfacePoint(mesh: CuttableMesh, surface: SurfacePatch, { triangle, weights }: SurfacePoint): number {
  const at: [number, number, number] = [0, 0, 0];
  for (let j = 0; j < 3; j++) {
    const corner = surface.triangles[triangle * 3 + j];
    for (let k = 0; k < 3; k++) at[k] += weights[j] * surface.positions[corner * 3 + k];
  }
  let best = -1, bestWeights: [number, number, number] = [1, 0, 0], bestLow = -Infinity;
  for (let t = 0; t < mesh.origin.length; t++) {
    if (mesh.origin[t] !== triangle) continue;
    const found = weightsIn(mesh, t, at);
    const low = Math.min(...found);
    if (low > bestLow) [best, bestWeights, bestLow] = [t, found, low];
  }
  if (best < 0) throw new Error(`No triangle ${triangle} on the surface.`);
  const corners = mesh.corners(best);
  const high = bestWeights.indexOf(Math.max(...bestWeights));
  if (bestWeights[high] > 1 - SNAP) return corners[high];
  const low = bestWeights.indexOf(Math.min(...bestWeights));
  if (bestWeights[low] < SNAP) return mesh.splitEdge(corners[(low + 1) % 3], corners[(low + 2) % 3], at);
  return mesh.splitTriangle(best, at);
}
