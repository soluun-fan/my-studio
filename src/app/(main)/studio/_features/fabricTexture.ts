import { RepeatWrapping, SRGBColorSpace, Texture } from "three";
import { FABRIC_TEXTURE_PX, FABRIC_TILE_MM } from "@/lib/constants";

/**
 * One fabric map as a repeating texture, with its own smaller versions (the GPU's would show knit as a grid of dots from afar).
 * UVs are metres of fabric and one tile covers FABRIC_TILE_MM: yarns keep their real size.
 */
export function fabricTexture(levels: Uint8ClampedArray<ArrayBuffer>[], isColor: boolean): Texture {
  const mipmaps = levels.map((pixels, level) => new ImageData(pixels, FABRIC_TEXTURE_PX >> level, FABRIC_TEXTURE_PX >> level));
  const texture = new Texture(mipmaps[0]);
  texture.mipmaps = mipmaps;
  texture.generateMipmaps = false;
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(1000 / FABRIC_TILE_MM, 1000 / FABRIC_TILE_MM);
  if (isColor) texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}
