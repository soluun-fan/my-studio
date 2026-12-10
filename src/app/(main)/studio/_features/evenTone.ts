/** Mean over 2 × `reach` + 1 neighbours along one direction of a square tile that repeats. */
function spread(values: Float32Array, size: number, reach: number, isDown: boolean): Float32Array {
  const out = new Float32Array(values.length), step = isDown ? size : 1, line = isDown ? 1 : size;
  for (let k = 0; k < size; k++) {
    const at = (i: number) => k * line + (((i % size) + size) % size) * step;
    let sum = 0;
    for (let i = -reach; i <= reach; i++) sum += values[at(i)];
    for (let i = 0; i < size; i++) {
      out[at(i)] = sum / (2 * reach + 1);
      sum += values[at(i + reach + 1)] - values[at(i - reach)];
    }
  }
  return out;
}

/** Patches and streaks wider than about this (mm) are taken out of a tile. */
const PATCH = 4;
const STREAK = 1.3;

/**
 * Takes out of a fabric's tile whatever can be made out from further off: patches, and streaks running right through it. Repeated
 * every few centimetres they showed as a grid over the whole garment. The yarns stay; `drawUnevenDye` puts streaks back that never repeat.
 */
export function evenTone(tone: Float32Array, size: number, mmPerPixel: number): Float32Array {
  const mean = tone.reduce((sum, value) => sum + value, 0) / tone.length;
  const patch = Math.round(PATCH / 2 / mmPerPixel), streak = Math.round(STREAK / 2 / mmPerPixel), whole = Math.floor((size - 1) / 2);
  const reaches = [[patch, patch], [streak, whole], [whole, streak]];
  return reaches.reduce((even, [across, down]) => {
    const broad = spread(spread(even, size, across, false), size, down, true);
    return even.map((value, i) => (value * mean) / broad[i]);
  }, tone);
}
