/** A ring pixel this close (RGB distance) to the ring's middle colour is the same cloth. */
const SAME = 40;
/** At least this share of the ring must be that one colour for it to be the cloth round the decoration. */
const LEAST_SHARE = 0.6;

/**
 * The cloth round a decoration cut from a photo (D-82): the middle colour (per channel) of the picture's outermost ring of pixels
 * (`data`: RGBA, `width` × `height`), or null when the ring is not mostly one colour (the box cut into a print or another garment),
 * when nothing is made clear.
 */
export function groundColour(data: ArrayLike<number>, width: number, height: number): number[] | null {
  const ring: number[][] = [];
  for (let x = 0; x < width; x++) for (const y of [0, height - 1]) ring.push([0, 1, 2].map((c) => data[(y * width + x) * 4 + c]));
  for (let y = 1; y < height - 1; y++) for (const x of [0, width - 1]) ring.push([0, 1, 2].map((c) => data[(y * width + x) * 4 + c]));
  if (!ring.length) return null;
  const middle = [0, 1, 2].map((c) => { const sorted = ring.map((rgb) => rgb[c]).sort((a, b) => a - b); return sorted[Math.floor(sorted.length / 2)]; });
  const same = ring.filter((rgb) => Math.hypot(rgb[0] - middle[0], rgb[1] - middle[1], rgb[2] - middle[2]) < SAME).length;
  return same >= ring.length * LEAST_SHARE ? middle : null;
}
