import type { FlatDistortion, SurfacePatch } from "@/types/flatten";

/** How each triangle of a flattened patch (`flat`, x y per point) stretches against the surface it came from (`FlatDistortion`). */
export function flatDistortion({ positions, triangles }: SurfacePatch, flat: Float64Array): FlatDistortion {
  const triangleCount = triangles.length / 3;
  const area = new Float64Array(triangleCount), longest = new Float64Array(triangleCount), shortest = new Float64Array(triangleCount);
  const length3 = (a: number, b: number) => Math.hypot(positions[a * 3] - positions[b * 3], positions[a * 3 + 1] - positions[b * 3 + 1], positions[a * 3 + 2] - positions[b * 3 + 2]);
  const length2 = (a: number, b: number) => Math.hypot(flat[a * 2] - flat[b * 2], flat[a * 2 + 1] - flat[b * 2 + 1]);
  for (let t = 0; t < triangleCount; t++) {
    const [a, b, c] = [triangles[t * 3], triangles[t * 3 + 1], triangles[t * 3 + 2]];
    const ux = positions[b * 3] - positions[a * 3], uy = positions[b * 3 + 1] - positions[a * 3 + 1], uz = positions[b * 3 + 2] - positions[a * 3 + 2];
    const vx = positions[c * 3] - positions[a * 3], vy = positions[c * 3 + 1] - positions[a * 3 + 1], vz = positions[c * 3 + 2] - positions[a * 3 + 2];
    const surface = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2;
    const flatArea = Math.abs((flat[b * 2] - flat[a * 2]) * (flat[c * 2 + 1] - flat[a * 2 + 1]) - (flat[c * 2] - flat[a * 2]) * (flat[b * 2 + 1] - flat[a * 2 + 1])) / 2;
    area[t] = surface > 0 ? flatArea / surface : 1;
    const ratios = [[a, b], [b, c], [c, a]].map(([p, q]) => length2(p, q) / Math.max(length3(p, q), 1e-12));
    longest[t] = Math.max(...ratios);
    shortest[t] = Math.min(...ratios);
  }
  return { area, longest, shortest };
}
