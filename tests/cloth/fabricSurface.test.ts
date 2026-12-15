import { describe, expect, it } from "vitest";
import { FABRIC_TILE_MM } from "@/lib/constants";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { createDrapeState } from "@/lib/drape/createDrapeState";
import type { DrapeMesh } from "@/types/drape";
import type { FabricId, FabricWeave } from "@/types/fabric";
import { fabricSurfaceAt } from "@/app/(main)/studio/_features/fabricSurfaceAt";
import { tileNoise } from "@/app/(main)/studio/_features/tileNoise";

const WEAVES: FabricWeave[] = ["knit", "rib", "poplin", "linen", "twill", "flannel", "silk", "satin", "crepe", "leather", "suede", "corduroy", "velvet", "net", "mesh"];

/** Two triangles sharing an edge: the smallest cloth that bends. */
const HINGE: DrapeMesh = {
  positions: Float64Array.from([0, 0, 0, 0.01, 0, 0, 0.005, 0.01, 0, 0.005, -0.01, 0]),
  triangles: Uint32Array.from([0, 1, 2, 1, 0, 3]),
  corners: Float64Array.from([0, 0, 0.01, 0, 0.005, 0.01, 0.01, 0, 0, 0, 0.005, -0.01]),
  layers: new Float64Array(4).fill(1), isBodice: new Uint8Array(4), isSeam: new Uint8Array(4), isRib: new Uint8Array(4),
};

describe("fabric physics", () => {
  it("bends more easily the lighter and limper the cloth (compliance ∝ 1 / (weight × bending length³))", () => {
    const bend = (id: FabricId) => createDrapeState(HINGE, FABRIC_PRESETS[id]).hinges.compliance[0];
    expect(bend("jersey")).toBeGreaterThan(0);
    expect(bend("silk")).toBeGreaterThan(bend("satin"));
    expect(bend("satin")).toBeGreaterThan(bend("jersey"));
    expect(bend("jersey")).toBeGreaterThan(bend("poplin"));
    expect(bend("linen")).toBeGreaterThan(bend("denim"));
    const rigidity = (id: FabricId) => FABRIC_PRESETS[id].gsm * FABRIC_PRESETS[id].bendingLengthCm ** 3;
    expect((bend("denim") * rigidity("denim")) / (bend("silk") * rigidity("silk"))).toBeCloseTo(1, 10);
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
