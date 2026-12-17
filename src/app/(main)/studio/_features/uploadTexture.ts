import { RepeatWrapping, SRGBColorSpace, Texture } from "three";

/** One map of an uploaded fabric picture (plan F2) as a repeating texture; its repeat is set where it is shown (`repeatedTexture`). */
export function uploadTexture(pixels: ImageData, isColor: boolean): Texture {
  const texture = new Texture(pixels);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  if (isColor) texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}
