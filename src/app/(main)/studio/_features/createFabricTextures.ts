import { FABRIC_TEXTURE_PX, FABRIC_TILE_MM } from "@/lib/constants";
import type { FabricTextures, FabricWeave } from "@/types/fabric";
import { CanvasTexture, Color, RepeatWrapping, SRGBColorSpace } from "three";
import { fabricSurfaceGrid } from "./fabricSurfaceGrid";

/** Undyed cotton weft (sRGB 0–255), seen through denim's indigo warp. */
const ECRU = [226, 219, 200];
const NONE: FabricTextures = { height: null, color: null, roughness: null };

const toTexture = (canvas: HTMLCanvasElement, isColor: boolean) => {
  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  // UVs are metres of fabric; one tile covers FABRIC_TILE_MM, so yarns keep their real size.
  texture.repeat.set(1000 / FABRIC_TILE_MM, 1000 / FABRIC_TILE_MM);
  if (isColor) texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
};

/**
 * Colour, height and roughness maps of one fabric, drawn yarn by yarn at true scale in a single pass and dyed with
 * the chosen colour. The colour is baked in (rather than tinting a grey map) so denim's white weft and the paler slubs
 * of linen keep their own colour instead of being multiplied by the dye.
 */
export function createFabricTextures(weave: FabricWeave, hex: string): FabricTextures {
  const size = FABRIC_TEXTURE_PX;
  const canvases = [0, 1, 2].map(() => Object.assign(document.createElement("canvas"), { width: size, height: size }));
  const contexts = canvases.map(canvas => canvas.getContext("2d"));
  const [colorContext, heightContext, roughContext] = contexts;
  if (!colorContext || !heightContext || !roughContext) return NONE;
  const dye = new Color(hex).getHexString();
  const rgb = [0, 2, 4].map(at => parseInt(dye.slice(at, at + 2), 16));
  const [color, height, rough] = contexts.map(() => new ImageData(size, size));
  const grid = fabricSurfaceGrid(weave);
  for (let pixel = 0; pixel < size * size; pixel++) {
    const i = pixel * 4;
    const tone = grid.tone[pixel];
    const weft = grid.weft[pixel];
    for (let c = 0; c < 3; c++) {
      const dyed = rgb[c] * tone;
      const undyed = ECRU[c] * (0.85 + 0.15 * tone);
      color.data[i + c] = dyed + (undyed - dyed) * weft;
      height.data[i + c] = grid.height[pixel];
      rough.data[i + c] = grid.rough[pixel];
    }
    color.data[i + 3] = height.data[i + 3] = rough.data[i + 3] = 255;
  }
  colorContext.putImageData(color, 0, 0);
  heightContext.putImageData(height, 0, 0);
  roughContext.putImageData(rough, 0, 0);
  return { color: toTexture(canvases[0], true), height: toTexture(canvases[1], false), roughness: toTexture(canvases[2], false) };
}
