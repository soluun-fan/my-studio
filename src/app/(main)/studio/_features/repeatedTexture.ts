import type { Texture } from "three";

/**
 * A copy of an uploaded fabric map (sharing its picture) repeating every `widthMm` across and in proportion down (plan F2). UVs are
 * metres of fabric, so the print or weave keeps the size it was given.
 */
export function repeatedTexture(texture: Texture, widthMm: number): Texture {
  const copy = texture.clone();
  const { width, height } = texture.image as ImageData;
  copy.repeat.set(1000 / widthMm, 1000 / ((widthMm * height) / width));
  return copy;
}
