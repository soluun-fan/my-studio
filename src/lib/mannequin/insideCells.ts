/** Tiny sideways shift of the test lines (m), so that none runs exactly through a point or edge of the surface. */
const NUDGE = [1.3e-7, 2.1e-7];

/**
 * Which grid points lie inside a closed surface: lines run along x through the grid, and a point with an odd number of
 * surface crossings before it is inside. `used` are the triangles (offsets) that reach into the grid.
 */
export function insideCells(p: Float64Array, triangles: Uint32Array, used: number[], origin: number[], size: number[], spacing: number): Uint8Array {
  const [nx, ny, nz] = size;
  const crossings = new Uint16Array(nx * ny * nz);
  for (const t of used) {
    const [a, b, c] = [triangles[t] * 3, triangles[t + 1] * 3, triangles[t + 2] * 3];
    const [ay, by, cy] = [a, b, c].map((i) => (p[i + 1] - origin[1]) / spacing + NUDGE[0] / spacing);
    const [az, bz, cz] = [a, b, c].map((i) => (p[i + 2] - origin[2]) / spacing + NUDGE[1] / spacing);
    const area = (by - ay) * (cz - az) - (cy - ay) * (bz - az);
    if (area === 0) continue;
    for (let j = Math.max(0, Math.ceil(Math.min(ay, by, cy))); j <= Math.min(ny - 1, Math.floor(Math.max(ay, by, cy))); j++) {
      for (let k = Math.max(0, Math.ceil(Math.min(az, bz, cz))); k <= Math.min(nz - 1, Math.floor(Math.max(az, bz, cz))); k++) {
        const u = ((j - ay) * (cz - az) - (cy - ay) * (k - az)) / area, v = ((by - ay) * (k - az) - (j - ay) * (bz - az)) / area;
        if (u < 0 || v < 0 || u + v > 1) continue;
        const x = p[a] + (p[b] - p[a]) * u + (p[c] - p[a]) * v;
        const i = Math.min(nx - 1, Math.max(0, Math.ceil((x - origin[0]) / spacing)));
        crossings[i + nx * (j + ny * k)]++;
      }
    }
  }
  const inside = new Uint8Array(crossings.length);
  for (let row = 0; row < inside.length; row += nx) {
    let count = 0;
    for (let i = row; i < row + nx; i++) { count += crossings[i]; inside[i] = count & 1; }
  }
  return inside;
}
