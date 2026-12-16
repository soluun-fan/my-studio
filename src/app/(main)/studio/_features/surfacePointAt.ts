import type { SurfacePatch, SurfacePoint } from "@/types/flatten";

type Vec3 = [number, number, number];

/** Where a picked point lies in triangle `triangle` of the surface, as barycentric weights (what the 3D pen keeps). */
export function surfacePointAt({ positions, triangles }: SurfacePatch, triangle: number, [px, py, pz]: Vec3): SurfacePoint {
  const corner = (k: number): Vec3 => { const i = triangles[triangle * 3 + k] * 3; return [positions[i], positions[i + 1], positions[i + 2]]; };
  const [a, b, c] = [corner(0), corner(1), corner(2)];
  const v0: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v1: Vec3 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], v2: Vec3 = [px - a[0], py - a[1], pz - a[2]];
  const dot = (p: Vec3, q: Vec3) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  const [d00, d01, d11, d20, d21] = [dot(v0, v0), dot(v0, v1), dot(v1, v1), dot(v2, v0), dot(v2, v1)];
  const denominator = d00 * d11 - d01 * d01 || 1;
  const v = Math.min(1, Math.max(0, (d11 * d20 - d01 * d21) / denominator));
  const w = Math.min(1 - v, Math.max(0, (d00 * d21 - d01 * d20) / denominator));
  return { triangle, weights: [1 - v - w, v, w] };
}
