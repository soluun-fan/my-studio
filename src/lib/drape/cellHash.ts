/** Spatial-hash bucket of the grid cell (ix, iy, iz) (Teschner et al. 2003); `mask` is the table size − 1 (a power of two). */
export const cellHash = (ix: number, iy: number, iz: number, mask: number) =>
  (Math.imul(ix, 73856093) ^ Math.imul(iy, 19349663) ^ Math.imul(iz, 83492791)) & mask;
