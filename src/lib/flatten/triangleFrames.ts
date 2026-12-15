import type { SurfacePatch } from "@/types/flatten";

/**
 * Each triangle laid flat in its own plane, true to its edge lengths: corner 0 at the origin, corner 1 on +x, corner 2 above
 * (y > 0). Six numbers per triangle (x0 y0 x1 y1 x2 y2); a triangle with no area gets corner 2 on the x axis.
 */
export function triangleFrames({ positions, triangles }: SurfacePatch): Float64Array {
  const frames = new Float64Array((triangles.length / 3) * 6);
  for (let t = 0; t < triangles.length / 3; t++) {
    const [a, b, c] = [triangles[t * 3] * 3, triangles[t * 3 + 1] * 3, triangles[t * 3 + 2] * 3];
    const ex = positions[b] - positions[a], ey = positions[b + 1] - positions[a + 1], ez = positions[b + 2] - positions[a + 2];
    const fx = positions[c] - positions[a], fy = positions[c + 1] - positions[a + 1], fz = positions[c + 2] - positions[a + 2];
    const length = Math.hypot(ex, ey, ez) || 1e-12;
    const along = (fx * ex + fy * ey + fz * ez) / length;
    const up = Math.hypot(fy * ez - fz * ey, fz * ex - fx * ez, fx * ey - fy * ex) / length;
    frames.set([0, 0, length, 0, along, up], t * 6);
  }
  return frames;
}
