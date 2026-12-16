import type { SurfacePatch, SurfacePoint } from "@/types/flatten";

/** Where a pen point is in space (m): its triangle's corners weighted by its barycentric weights. */
export function surfacePosition({ positions, triangles }: SurfacePatch, { triangle, weights }: SurfacePoint): [number, number, number] {
  const at: [number, number, number] = [0, 0, 0];
  for (let k = 0; k < 3; k++) {
    const i = triangles[triangle * 3 + k] * 3;
    for (let axis = 0; axis < 3; axis++) at[axis] += positions[i + axis] * weights[k];
  }
  return at;
}
