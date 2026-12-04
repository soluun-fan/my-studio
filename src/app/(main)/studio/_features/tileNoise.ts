const hash = (x: number, y: number, seed: number) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed + 1, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};
const wrap = (i: number, period: number) => ((i % period) + period) % period;
const fade = (t: number) => t * t * (3 - 2 * t);

/**
 * Smooth value noise in [0, 1] that repeats every `periodX` × `periodY` lattice cells, so a texture tile built from it
 * has no seams. At integer coordinates it returns the lattice value itself, which doubles as a per-yarn random number.
 */
export function tileNoise(x: number, y: number, periodX: number, periodY: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const tx = fade(x - ix);
  const ty = fade(y - iy);
  const x0 = wrap(ix, periodX);
  const x1 = wrap(ix + 1, periodX);
  const y0 = wrap(iy, periodY);
  const y1 = wrap(iy + 1, periodY);
  const top = hash(x0, y0, seed) + (hash(x1, y0, seed) - hash(x0, y0, seed)) * tx;
  const bottom = hash(x0, y1, seed) + (hash(x1, y1, seed) - hash(x0, y1, seed)) * tx;
  return top + (bottom - top) * ty;
}
