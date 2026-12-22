/** A cloth piece's texture layout as the GPU holds it: two numbers (u, v) per vertex, the first `count` of them in use. */
type ClothSurface = { uv: ArrayLike<number>; count: number };

/**
 * Which way round x lies in a cloth piece's texture: a piece cut twice may be mirrored in one copy (a trouser leg) and not in
 * another (a sleeve, whose face turns it back), so the sign is the one under which the cloth reaches as far each way as the 2D
 * outline does (`[low, high]`, cm).
 */
export function clothSignOf(surface: ClothSurface, [low, high]: [number, number]): 1 | -1 {
  let least = Infinity, most = -Infinity;
  for (let v = 0; v < surface.count; v++) { least = Math.min(least, surface.uv[v * 2] * 100); most = Math.max(most, surface.uv[v * 2] * 100); }
  return Math.abs(least - low) + Math.abs(most - high) <= Math.abs(least + high) + Math.abs(most + low) ? 1 : -1;
}
