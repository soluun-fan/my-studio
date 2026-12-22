import { PHOTO_CROP } from "@/lib/photo/photoCropSettings";
import type { PhotoSquare } from "@/types/prints";

/** Colour distance (RGB) under which a pixel is the garment's own cloth (clear) and over which it is all badge; between, a soft edge. */
const CLEAR = { below: 38, over: 78 };

/**
 * A badge cut from a photo (D-79) as a small PNG data URL: the square drawn at `PHOTO_CROP.badgePx`, the garment's own colour
 * (`main`) made clear round the badge so only the badge itself lands on the 3D cloth and the pattern. Null when it cannot be drawn.
 */
export function badgeCutout(photo: CanvasImageSource, { x, y, side }: PhotoSquare, main: readonly number[]): string | null {
  const size = PHOTO_CROP.badgePx, canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.drawImage(photo, x, y, side, side, 0, 0, size, size);
  const picture = context.getImageData(0, 0, size, size), { data } = picture;
  for (let at = 0; at < data.length; at += 4) {
    const gap = Math.hypot(data[at] - main[0], data[at + 1] - main[1], data[at + 2] - main[2]);
    data[at + 3] = Math.round(255 * Math.min(1, Math.max(0, (gap - CLEAR.below) / (CLEAR.over - CLEAR.below))));
  }
  context.putImageData(picture, 0, 0);
  return canvas.toDataURL("image/png");
}
