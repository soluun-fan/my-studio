import type { StillSettings } from "@/types/renderStill";
import { STILL } from "./stillSettings";

/**
 * Turns the pixels read back from the graphics card (bottom row first, colour not multiplied by cover) into a PNG: the rows turned
 * the right way up, laid on the studio backdrop unless the background is to stay clear.
 */
export function stillPng(pixels: Uint8Array, width: number, height: number, settings: StillSettings): Promise<Blob | null> {
  const image = new ImageData(width, height), row = width * 4;
  for (let y = 0; y < height; y++) image.data.set(pixels.subarray((height - 1 - y) * row, (height - y) * row), y * row);
  const drawn = document.createElement("canvas");
  drawn.width = width;
  drawn.height = height;
  drawn.getContext("2d")?.putImageData(image, 0, 0);
  if (settings.isTransparent) return new Promise((done) => drawn.toBlob(done, "image/png"));
  const still = document.createElement("canvas");
  still.width = width;
  still.height = height;
  const paint = still.getContext("2d");
  if (!paint) return Promise.resolve(null);
  const fall = paint.createLinearGradient(0, 0, 0, height);
  fall.addColorStop(0, STILL.backdrop.top);
  fall.addColorStop(1, STILL.backdrop.bottom);
  paint.fillStyle = fall;
  paint.fillRect(0, 0, width, height);
  paint.drawImage(drawn, 0, 0);
  return new Promise((done) => still.toBlob(done, "image/png"));
}
