import { describe, expect, it } from "vitest";
import { FABRIC_TILE_MM } from "@/lib/constants";
import { FABRIC_IDS } from "@/lib/cloth/fabricIds";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { SHEER_OPACITY } from "@/lib/cloth/sheerOpacity";
import type { FabricWeave } from "@/types/fabric";
import { fabricMipmaps } from "@/app/(main)/studio/_features/fabricMipmaps";
import { fabricSurfaceAt } from "@/app/(main)/studio/_features/fabricSurfaceAt";

/** Share of the tile that is open (a hole), sampled every 0.05 mm over a 4 mm patch. */
function openShare(weave: FabricWeave): number {
  let open = 0, count = 0;
  for (let u = 0; u < 4; u += 0.05) for (let v = 0; v < 4; v += 0.05) { open += fabricSurfaceAt(weave, u, v).open ?? 0; count++; }
  return open / count;
}

// Looks that need more than a texture (plan F8): render only, the drape never sees them.
describe("see-through, net and pile looks", () => {
  it("tulle is a net of mostly holes, sports mesh a ground with a quarter open, and woven cloth is closed", () => {
    expect(openShare("net")).toBeGreaterThan(0.55);
    expect(openShare("net")).toBeLessThan(0.8);
    expect(openShare("mesh")).toBeGreaterThan(0.18);
    expect(openShare("mesh")).toBeLessThan(0.35);
    for (const weave of ["knit", "twill", "satin", "velvet", "corduroy", "crepe"] as FabricWeave[]) expect(openShare(weave)).toBe(0);
  });

  it("a net's holes stay in its texture from afar: the smaller versions keep the mean opacity", () => {
    const size = 64, pixels = new Uint8ClampedArray(size * size * 4);
    for (let i = 0; i < size * size; i++) pixels.set([200, 100, 50, (i % size) % 2 ? 255 : 0], i * 4);
    const levels = fabricMipmaps(pixels, size, true);
    expect(levels.at(-1)![3]).toBeCloseTo(127.5, -1);
    const opaque = fabricMipmaps(new Uint8ClampedArray(size * size * 4).fill(255), size, false);
    expect(opaque.every((level) => level.every((value) => value === 255))).toBe(true);
  });

  it("only the sheer fabrics let light through their yarns, and none vanishes", () => {
    for (const fabric of FABRIC_IDS) {
      const opacity = SHEER_OPACITY[fabric] ?? 1;
      expect(opacity).toBeGreaterThan(0.3);
      expect(opacity).toBeLessThanOrEqual(1);
      if (opacity < 1) expect(FABRIC_PRESETS[fabric].gsm).toBeLessThan(100);
    }
    expect(Object.keys(SHEER_OPACITY).sort()).toEqual(["chiffon", "georgette", "organza"]);
  });

  it("velvet and corduroy have pile: the sheen of fibres standing up at grazing light", () => {
    for (const fabric of ["velvet", "corduroy"] as const) expect(FABRIC_PRESETS[fabric].sheen).toBeGreaterThanOrEqual(0.9);
    // Corduroy's wales divide the tile, so it repeats without a seam.
    expect(Number.isInteger(Math.round((FABRIC_TILE_MM / 3.2) * 1e9) / 1e9)).toBe(true);
  });
});
