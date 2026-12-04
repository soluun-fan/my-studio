import { describe, expect, it } from "vitest";
import { FABRIC_TILE_MM } from "@/lib/constants";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import type { FabricWeave } from "@/types/fabric";
import { fabricSurfaceAt } from "@/app/(main)/studio/_features/fabricSurfaceAt";
import { tileNoise } from "@/app/(main)/studio/_features/tileNoise";

const WEAVES: FabricWeave[] = ["knit", "rib", "poplin", "linen", "twill", "flannel", "silk", "satin"];

describe("fabric physics", () => {
  it("bends more easily the lighter and limper the cloth (compliance ∝ 1 / (weight × bending length³))", () => {
    const bend = (id: keyof typeof FABRIC_PRESETS) => FABRIC_PRESETS[id].bend;
    expect(bend("jersey")).toBeCloseTo(8e-4, 10);
    expect(bend("silk")).toBeGreaterThan(bend("satin"));
    expect(bend("satin")).toBeGreaterThan(bend("jersey"));
    expect(bend("jersey")).toBeGreaterThan(bend("poplin"));
    expect(bend("linen")).toBeGreaterThan(bend("denim"));
    const { gsm, bendingLengthCm } = FABRIC_PRESETS.denim;
    expect(bend("denim") * gsm * bendingLengthCm ** 3).toBeCloseTo(bend("silk") * FABRIC_PRESETS.silk.gsm * FABRIC_PRESETS.silk.bendingLengthCm ** 3, 10);
  });
});

describe("fabric textures", () => {
  it("noise repeats with its period", () => {
    for (const [x, y] of [[0.3, 0.7], [5.5, 2.25], [9.9, 0.1]]) {
      expect(tileNoise(x + 10, y + 4, 10, 4, 3)).toBeCloseTo(tileNoise(x, y, 10, 4, 3), 12);
    }
  });

  it.each(WEAVES)("%s tiles seamlessly and stays in range", (weave) => {
    for (let i = 0; i < 200; i++) {
      // Half a hundredth of a mm off the grid, so no sample sits exactly on a yarn edge (all pitches are 0.01 mm multiples).
      const u = Math.round((i * 7.31) % FABRIC_TILE_MM * 100) / 100 + 0.005;
      const v = Math.round((i * 3.17) % FABRIC_TILE_MM * 100) / 100 + 0.005;
      const here = fabricSurfaceAt(weave, u, v);
      const wrapped = fabricSurfaceAt(weave, u + FABRIC_TILE_MM, v + FABRIC_TILE_MM);
      expect(wrapped.height).toBeCloseTo(here.height, 6);
      expect(wrapped.tone).toBeCloseTo(here.tone, 6);
      expect(here.height).toBeGreaterThanOrEqual(0);
      expect(here.height).toBeLessThanOrEqual(1);
      expect(here.weft).toBeGreaterThanOrEqual(0);
      expect(here.weft).toBeLessThanOrEqual(1);
      expect(here.tone).toBeGreaterThan(0.4);
      expect(here.tone).toBeLessThan(1.6);
    }
  });
});
