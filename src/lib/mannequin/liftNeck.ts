/** The head is drawn over the top of the neck it goes on from, this far (m) outside it: more than their facets differ, less than shows. */
const LIFT = 0.0006;
/** Over this much (m) above the cut the two become one again: there is no neck underneath any more. */
const FADE = 0.015;

/** Moves the part of a drawn head that overlaps the neck outwards, so that the two never fight over the same place. `above` is a point's height over the neck cut, `x` and `z` the neck's middle. */
export function liftNeck(positions: Float64Array, above: (point: number) => number, { x, z }: { x: number; z: number }): void {
  for (let v = 0; v < positions.length / 3; v++) {
    const share = Math.min(1, Math.max(0, 1 - above(v) / FADE));
    const outX = positions[v * 3] - x, outZ = positions[v * 3 + 2] - z, out = Math.hypot(outX, outZ);
    if (share === 0 || out < 1e-6) continue;
    positions[v * 3] += (outX / out) * LIFT * share;
    positions[v * 3 + 2] += (outZ / out) * LIFT * share;
  }
}
