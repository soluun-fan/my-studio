import { describe, expect, it } from "vitest";
import { drawFabric } from "@/app/(main)/studio/_features/drawFabric";
import { fabricMipmaps } from "@/app/(main)/studio/_features/fabricMipmaps";
import { FABRIC_TEXTURE_PX, FABRIC_TILE_MM } from "@/lib/constants";

/** Spread (standard deviation) of a map's first channel. */
const spread = (pixels: ArrayLike<number>) => {
  const values = Array.from({ length: pixels.length / 4 }, (_, k) => pixels[k * 4]);
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  return Math.sqrt(values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length);
};
/** What the GPU makes of a map: 2×2 pixels averaged, level after level. */
const boxHalved = (pixels: ArrayLike<number>, size: number) => {
  const half = size / 2;
  return Float64Array.from({ length: half * half * 4 }, (_, i) => {
    const [x, y, channel] = [(i / 4) % half | 0, (i / 4 / half) | 0, i % 4];
    return [0, 1].flatMap((dy) => [0, 1].map((dx) => pixels[((2 * y + dy) * size + 2 * x + dx) * 4 + channel])).reduce((a, b) => a + b) / 4;
  });
};

// 2026-12-10: from a whole-body view a jersey tee showed a grid of dots. Its 0.8 mm wales do not fit 1 and 2 mm pixels, so
// halving the yarn map 2×2 at a time kept 9% of their relief as a beat at 1 mm a pixel.
describe("fabric maps seen from afar", () => {
  it("jersey's loops fade to an even surface at 1 mm a pixel, where 2×2 averaging leaves a beat", () => {
    const { height } = drawFabric("knit", { hex: "#ffffff", print: "plain", printHex: "#ffffff" });
    const levels = fabricMipmaps(height, FABRIC_TEXTURE_PX, false);
    const coarse = levels.findIndex((_, level) => (FABRIC_TILE_MM / FABRIC_TEXTURE_PX) * 2 ** level >= 1);
    let box: ArrayLike<number> = height;
    for (let level = 0; level < coarse; level++) box = boxHalved(box, FABRIC_TEXTURE_PX >> level);
    expect(levels).toHaveLength(Math.log2(FABRIC_TEXTURE_PX) + 1);
    expect(levels.at(-1)).toHaveLength(4);
    expect(spread(box) / spread(height)).toBeGreaterThan(0.05);
    expect(spread(levels[coarse]) / spread(height)).toBeLessThan(0.02);
  });
});
