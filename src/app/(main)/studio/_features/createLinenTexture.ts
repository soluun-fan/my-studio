import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";

const SIZE = 128;
const THREAD = 4;

/**
 * Procedural linen/canvas weave (pale grey, used as a colour map and a bump map): alternating over/under threads
 * with slubby, uneven yarns. Deterministic (seeded), so every render looks the same. Browser only.
 */
export function createLinenTexture(repeatU: number, repeatV: number): CanvasTexture | null {
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const context = canvas.getContext("2d");
  if (!context) return null;

  let seed = 7;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  context.fillStyle = "#e4e4e4";
  context.fillRect(0, 0, SIZE, SIZE);
  for (let x = 0; x < SIZE; x += THREAD) {
    const warp = 220 + random() * 26;
    for (let y = 0; y < SIZE; y += THREAD) {
      const isWarpOver = (x / THREAD + y / THREAD) % 2 === 0;
      const tone = isWarpOver ? warp : 206 + random() * 24;
      context.fillStyle = `rgb(${tone}, ${tone}, ${tone})`;
      context.fillRect(x + 0.4, y + 0.4, THREAD - 0.8, THREAD - 0.8);
    }
  }

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(repeatU, repeatV);
  texture.anisotropy = 4;
  return texture;
}
