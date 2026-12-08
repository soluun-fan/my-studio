import { FABRIC_TEXTURE_PX } from "@/lib/constants";
import type { FabricPixels, FabricWeave } from "@/types/fabric";
import { fabricSurfaceGrid } from "./fabricSurfaceGrid";

/** Undyed cotton weft (sRGB 0–255), seen through denim's indigo warp. */
const ECRU = [226, 219, 200];

/**
 * Colour, height and roughness pixels (RGBA) of one fabric, drawn yarn by yarn at true scale in a single pass and dyed
 * with the chosen colour (`hex`, #rrggbb). The colour is baked in (rather than tinting a grey map) so denim's white weft
 * and the paler slubs of linen keep their own colour instead of being multiplied by the dye.
 */
export function drawFabric(weave: FabricWeave, hex: string): FabricPixels {
  const count = FABRIC_TEXTURE_PX * FABRIC_TEXTURE_PX;
  const rgb = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
  const [color, height, roughness] = [0, 1, 2].map(() => new Uint8ClampedArray(count * 4));
  const grid = fabricSurfaceGrid(weave);
  for (let pixel = 0; pixel < count; pixel++) {
    const i = pixel * 4;
    const tone = grid.tone[pixel];
    const weft = grid.weft[pixel];
    for (let c = 0; c < 3; c++) {
      const dyed = rgb[c] * tone;
      const undyed = ECRU[c] * (0.85 + 0.15 * tone);
      color[i + c] = dyed + (undyed - dyed) * weft;
      height[i + c] = grid.height[pixel];
      roughness[i + c] = grid.rough[pixel];
    }
    color[i + 3] = height[i + 3] = roughness[i + 3] = 255;
  }
  return { color, height, roughness };
}
