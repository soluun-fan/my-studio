import type { SurfacePatch, SurfacePoint } from "@/types/flatten";

type Vec3 = [number, number, number];

const sub = (p: Vec3, q: Vec3): Vec3 => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
const dot = (p: Vec3, q: Vec3) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];

/** Barycentric weights of the point of triangle (a, b, c) closest to p (Ericson, Real-Time Collision Detection §5.1.5). */
function closestWeights(p: Vec3, a: Vec3, b: Vec3, c: Vec3): [number, number, number] {
  const ab = sub(b, a), ac = sub(c, a), ap = sub(p, a);
  const d1 = dot(ab, ap), d2 = dot(ac, ap);
  if (d1 <= 0 && d2 <= 0) return [1, 0, 0];
  const bp = sub(p, b), d3 = dot(ab, bp), d4 = dot(ac, bp);
  if (d3 >= 0 && d4 <= d3) return [0, 1, 0];
  const vc = d1 * d4 - d3 * d2;
  if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); return [1 - v, v, 0]; }
  const cp = sub(p, c), d5 = dot(ab, cp), d6 = dot(ac, cp);
  if (d6 >= 0 && d5 <= d6) return [0, 0, 1];
  const vb = d5 * d2 - d1 * d6;
  if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); return [1 - w, 0, w]; }
  const va = d3 * d6 - d5 * d4;
  if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / (d4 - d3 + (d5 - d6)); return [0, 1 - w, w]; }
  const scale = 1 / (va + vb + vc), v = vb * scale, w = vc * scale;
  return [1 - v - w, v, w];
}

/** The surface's centre plane left to right: the x of its area centroid (a body standing at x = 0 gives about 0). */
function centreX({ positions, triangles }: SurfacePatch): number {
  let sum = 0, weight = 0;
  for (let t = 0; t < triangles.length / 3; t++) {
    const [a, b, c] = [0, 1, 2].map((j) => [0, 1, 2].map((k) => positions[triangles[t * 3 + j] * 3 + k]) as Vec3);
    const u = sub(b, a), v = sub(c, a);
    const area = Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]);
    sum += area * (a[0] + b[0] + c[0]) / 3;
    weight += area;
  }
  return weight > 0 ? sum / weight : 0;
}

/**
 * A 3D pen point mirrored left to right (plan B14: "mirror the line to the other side"): the point reflected in the plane
 * x = `planeX` (by default the surface's centre plane), then snapped to the nearest place on the surface. `gap` is how far
 * (surface units, m) the reflection was from the surface: near 0 on a symmetric body; large where the two sides differ,
 * e.g. one arm raised, so the pen can warn or refuse.
 */
export function mirrorSurfacePoint(surface: SurfacePatch, { triangle, weights }: SurfacePoint, planeX = centreX(surface)): { point: SurfacePoint; gap: number } {
  const { positions, triangles } = surface;
  const cornerOf = (t: number, j: number): Vec3 => {
    const p = triangles[t * 3 + j];
    return [positions[p * 3], positions[p * 3 + 1], positions[p * 3 + 2]];
  };
  const at: Vec3 = [0, 0, 0];
  for (let j = 0; j < 3; j++) cornerOf(triangle, j).forEach((value, k) => { at[k] += weights[j] * value; });
  const target: Vec3 = [2 * planeX - at[0], at[1], at[2]];
  let best: SurfacePoint = { triangle: 0, weights: [1, 0, 0] }, nearest = Infinity;
  for (let t = 0; t < triangles.length / 3; t++) {
    const [a, b, c] = [cornerOf(t, 0), cornerOf(t, 1), cornerOf(t, 2)];
    const found = closestWeights(target, a, b, c);
    const place = [0, 1, 2].map((k) => found[0] * a[k] + found[1] * b[k] + found[2] * c[k]) as Vec3;
    const away = Math.hypot(...sub(place, target));
    if (away < nearest) [best, nearest] = [{ triangle: t, weights: found }, away];
  }
  return { point: best, gap: nearest };
}
