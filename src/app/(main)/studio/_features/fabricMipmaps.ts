/** Binomial weights (≈ a Gaussian): a smaller picture keeps what it can show and drops yarns finer than its pixels. */
const TAPS = [1, 4, 6, 4, 1].map((weight) => weight / 16);
/** Screen value (0–255) to light, and light (in 4096 steps) back to a screen value. */
const LIGHT = Float32Array.from({ length: 256 }, (_, value) => {
  const share = value / 255;
  return 255 * (share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4);
});
const SCREEN = Uint8ClampedArray.from({ length: 4096 }, (_, step) => {
  const share = step / 4095;
  return 255 * (share <= 0.0031308 ? share * 12.92 : 1.055 * share ** (1 / 2.4) - 0.055);
});

/**
 * Smooths `from` along one direction and keeps every second pixel: `count` lines of `size` pixels, `step` (in RGBA values) apart along
 * a line and `stride` apart from line to line; the tile wraps round at its edges. Alpha (a net's holes) is averaged as it is.
 */
function halveAlong(from: Float32Array, to: Float32Array, size: number, count: number, step: number, stride: number, outStep: number, outStride: number) {
  const offsets = Int32Array.from({ length: (size / 2) * 5 }, (_, i) => ((2 * Math.floor(i / 5) + (i % 5) - 2 + size) % size) * step);
  for (let line = 0; line < count; line++) {
    const start = line * stride, outStart = line * outStride;
    for (let x = 0; x < size / 2; x++) {
      let red = 0, green = 0, blue = 0, alpha = 0;
      for (let k = 0; k < 5; k++) {
        const at = start + offsets[x * 5 + k], weight = TAPS[k];
        red += weight * from[at];
        green += weight * from[at + 1];
        blue += weight * from[at + 2];
        alpha += weight * from[at + 3];
      }
      const out = outStart + x * outStep;
      to[out] = red;
      to[out + 1] = green;
      to[out + 2] = blue;
      to[out + 3] = alpha;
    }
  }
}

/**
 * Every smaller version (mip level) of a square, tiling fabric map (RGBA), down to one pixel, the map itself first. The GPU's own
 * halving averages 2×2 pixels, which leaves a beat of yarns that do not fit its pixels (9% of jersey's loop relief at 1 mm a
 * pixel); smoothed first, they fade to their mean as real cloth does from afar. A colour map is averaged as light, not as screen values.
 */
export function fabricMipmaps(pixels: Uint8ClampedArray<ArrayBuffer>, size: number, isColor: boolean): Uint8ClampedArray<ArrayBuffer>[] {
  const levels = [pixels];
  let level = new Float32Array(pixels.length);
  for (let i = 0; i < pixels.length; i++) level[i] = isColor && i % 4 !== 3 ? LIGHT[pixels[i]] : pixels[i];
  for (let width = size; width > 1; width /= 2) {
    const half = width / 2, across = new Float32Array(half * width * 4), next = new Float32Array(half * half * 4);
    halveAlong(level, across, width, width, 4, width * 4, 4, half * 4);
    halveAlong(across, next, width, half, half * 4, 4, half * 4, 4);
    const screen = new Uint8ClampedArray(next.length);
    for (let i = 0; i < next.length; i++) screen[i] = i % 4 === 3 || !isColor ? next[i] : SCREEN[Math.round((next[i] / 255) * 4095)];
    levels.push(screen);
    level = next;
  }
  return levels;
}
