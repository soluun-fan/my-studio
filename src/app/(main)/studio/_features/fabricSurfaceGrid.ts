import { FABRIC_TEXTURE_PX, FABRIC_TILE_MM } from "@/lib/constants";
import type { FabricWeave } from "@/types/fabric";
import { evenTone } from "./evenTone";
import { fabricSurfaceAt } from "./fabricSurfaceAt";

/** `open`: how much light passes (255 a hole in a net, 0 closed cloth). */
export type FabricSurfaceGrid = { tone: Float32Array; weft: Float32Array; height: Uint8ClampedArray; rough: Uint8ClampedArray; open: Uint8ClampedArray };

const grids = new Map<FabricWeave, FabricSurfaceGrid>();

/**
 * The weave sampled on every texture pixel, kept per weave: drawing a million yarn samples takes a moment, while
 * re-dyeing them in another colour is quick, so changing colour reuses this grid.
 */
export function fabricSurfaceGrid(weave: FabricWeave): FabricSurfaceGrid {
  const cached = grids.get(weave);
  if (cached) return cached;
  const size = FABRIC_TEXTURE_PX;
  const grid: FabricSurfaceGrid = {
    tone: new Float32Array(size * size),
    weft: new Float32Array(size * size),
    height: new Uint8ClampedArray(size * size),
    rough: new Uint8ClampedArray(size * size),
    open: new Uint8ClampedArray(size * size),
  };
  const mmPerPixel = FABRIC_TILE_MM / size;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const surface = fabricSurfaceAt(weave, (x + 0.5) * mmPerPixel, (y + 0.5) * mmPerPixel);
      const i = y * size + x;
      grid.tone[i] = surface.tone;
      grid.weft[i] = surface.weft;
      grid.height[i] = 255 * surface.height;
      grid.rough[i] = 255 * surface.rough;
      grid.open[i] = 255 * (surface.open ?? 0);
    }
  }
  grid.tone = evenTone(grid.tone, size, mmPerPixel);
  grids.set(weave, grid);
  return grid;
}
