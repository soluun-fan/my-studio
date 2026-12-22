import { FABRIC_TEXTURE_PX, FABRIC_TILE_MM } from "@/lib/constants";
import type { FabricDye, FabricPixels, FabricWeave } from "@/types/fabric";
import { fabricSurfaceGrid } from "./fabricSurfaceGrid";
import { printShareAt } from "./printShareAt";

/** Undyed cotton weft (sRGB 0–255), seen through denim's indigo warp. */
const ECRU = [226, 219, 200];
const rgbOf = (hex: string) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
/**
 * A brocade's figure is woven, not printed (D-72): it takes the figure colour only part way, and its floats lie looser than the
 * satin ground, so they are rougher (a softer, duller gleam) and stand a little proud: the flowers show by sheen.
 */
const BROCADE = { tone: 0.45, rougher: 70, prouder: 24 };

/**
 * Colour, height and roughness pixels (RGBA) of one fabric, drawn yarn by yarn at true scale in a single pass and dyed
 * with the chosen colours. The colour is baked in (rather than tinting a grey map) so denim's white weft
 * and the paler slubs of linen keep their own colour instead of being multiplied by the dye, and a pattern sits in the yarns.
 * The colour map's alpha is the cloth itself: transparent in the holes of a net.
 */
export function drawFabric(weave: FabricWeave, { hex, print, printHex }: FabricDye): FabricPixels {
  const size = FABRIC_TEXTURE_PX, mmPerPixel = FABRIC_TILE_MM / size;
  const ground = rgbOf(hex), second = rgbOf(printHex);
  const [color, height, roughness] = [0, 1, 2].map(() => new Uint8ClampedArray(size * size * 4));
  const grid = fabricSurfaceGrid(weave);
  for (let pixel = 0; pixel < size * size; pixel++) {
    const i = pixel * 4;
    const tone = grid.tone[pixel];
    const weft = grid.weft[pixel];
    const figure = print === "plain" ? 0 : printShareAt(print, ((pixel % size) + 0.5) * mmPerPixel, (Math.floor(pixel / size) + 0.5) * mmPerPixel);
    const woven = print === "brocade" ? figure : 0, share = woven ? figure * BROCADE.tone : figure;
    for (let c = 0; c < 3; c++) {
      const dyed = (ground[c] + (second[c] - ground[c]) * share) * tone;
      const undyed = ECRU[c] * (0.85 + 0.15 * tone);
      color[i + c] = dyed + (undyed - dyed) * weft;
      height[i + c] = grid.height[pixel] + BROCADE.prouder * woven;
      roughness[i + c] = grid.rough[pixel] + BROCADE.rougher * woven;
    }
    height[i + 3] = roughness[i + 3] = 255;
    // A net's holes let the light (and the body) through: the colour map's alpha.
    color[i + 3] = 255 - grid.open[pixel];
  }
  return { color, height, roughness };
}
