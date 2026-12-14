import { RepeatWrapping, SRGBColorSpace, Texture } from "three";
import { FABRIC_TEXTURE_PX, FABRIC_TILE_MM } from "@/lib/constants";

/** One fabric map as a repeating texture. UVs are metres of fabric and one tile covers FABRIC_TILE_MM: yarns keep their real size. */
export function fabricTexture(pixels: Uint8ClampedArray<ArrayBuffer>, isColor: boolean): Texture {
  const texture = new Texture(new ImageData(pixels, FABRIC_TEXTURE_PX, FABRIC_TEXTURE_PX));
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(1000 / FABRIC_TILE_MM, 1000 / FABRIC_TILE_MM);
  if (isColor) texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}
