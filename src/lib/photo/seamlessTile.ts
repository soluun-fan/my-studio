import { PHOTO_CROP } from "@/lib/photo/photoCropSettings";
import type { PhotoSquare } from "@/types/prints";

/**
 * A square cut from a photo made into a tile that repeats without a seam (D-78), as a small JPEG data URL: the cut moved by half
 * its side (wrapped round) lies underneath, so the tile's edges are the cut's middle, and the cut itself lies over it, fading out
 * towards its edges. Null when the browser cannot draw it.
 */
export function seamlessTile(photo: CanvasImageSource, { x, y, side }: PhotoSquare): string | null {
  const size = PHOTO_CROP.tilePx, half = size / 2;
  const cut = document.createElement("canvas"), out = document.createElement("canvas");
  cut.width = cut.height = out.width = out.height = size;
  const cutContext = cut.getContext("2d"), outContext = out.getContext("2d");
  if (!cutContext || !outContext) return null;
  cutContext.drawImage(photo, x, y, side, side, 0, 0, size, size);
  for (const [dx, dy] of [[-half, -half], [half, -half], [-half, half], [half, half]]) outContext.drawImage(cut, dx, dy);
  // The cut over it, clear at the edges: a round fade from the middle.
  const fade = outContext.createRadialGradient(half, half, size * 0.22, half, half, half);
  fade.addColorStop(0, "rgba(0,0,0,1)");
  fade.addColorStop(1, "rgba(0,0,0,0)");
  cutContext.globalCompositeOperation = "destination-in";
  cutContext.fillStyle = fade;
  cutContext.fillRect(0, 0, size, size);
  outContext.drawImage(cut, 0, 0);
  return out.toDataURL("image/jpeg", PHOTO_CROP.quality);
}
