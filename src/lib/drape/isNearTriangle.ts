/** Whether the point at `i` lies within `reach` of the plane of triangle a, b, c, and at most `spare` outside its sides (offsets into `p`). */
export function isNearTriangle(p: Float64Array, i: number, a: number, b: number, c: number, reach: number, spare: number): boolean {
  const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
  const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
  const x = p[i] - p[a], y = p[i + 1] - p[a + 1], z = p[i + 2] - p[a + 2];
  const area = nx * nx + ny * ny + nz * nz, gap = x * nx + y * ny + z * nz;
  if (area < 1e-24 || gap * gap > reach * reach * area) return false;
  const size = Math.sqrt(area);
  // Distance inside each side × that side's length.
  const alongB = ((y * vz - z * vy) * nx + (z * vx - x * vz) * ny + (x * vy - y * vx) * nz) / size;
  const alongC = ((uy * z - uz * y) * nx + (uz * x - ux * z) * ny + (ux * y - uy * x) * nz) / size;
  const isOutside = (inside: number, ex: number, ey: number, ez: number) => inside < 0 && inside * inside > spare * spare * (ex * ex + ey * ey + ez * ez);
  return !isOutside(alongB, vx, vy, vz) && !isOutside(alongC, ux, uy, uz) && !isOutside(size - alongB - alongC, vx - ux, vy - uy, vz - uz);
}
