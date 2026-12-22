import { PHOTO_CROP } from "@/lib/photo/photoCropSettings";
import { groundColour } from "./groundColour";

/** Colour distance (RGB) under which a pixel is the cloth round the decoration (clear) and over which it is all decoration; between, a soft edge. */
const CLEAR = { below: 38, over: 78 };
/** Each try draws the picture this much smaller when its data URL is longer than `PHOTO_CROP.mostChars`. */
const SHRINK = 0.75;

type PixelBox = { x: number; y: number; width: number; height: number };

/** The mean colour of the pixels at least half seen (RGBA `data`), as #rrggbb; of all of them when none is. */
function meanHex(data: Uint8ClampedArray): string {
  const sum = [0, 0, 0], all = [0, 0, 0];
  let seen = 0;
  for (let at = 0; at < data.length; at += 4) for (let c = 0; c < 3; c++) {
    all[c] += data[at + c];
    if (data[at + 3] >= 128) { sum[c] += data[at + c]; if (c === 0) seen++; }
  }
  const mean = seen ? sum.map((value) => value / seen) : all.map((value) => value / (data.length / 4));
  return `#${mean.map((value) => Math.round(value).toString(16).padStart(2, "0")).join("")}`;
}

/**
 * A decoration cut from a photo (D-82) as a small PNG data URL, its longest side at most `PHOTO_CROP.badgePx` and its data URL at
 * most `PHOTO_CROP.mostChars` long: the cloth round it (`groundColour`, the box's outer ring) made clear so only the decoration lands
 * on the garment; kept whole when the ring is not one colour. `hex`: the mean colour of what is kept (its pixels at least half
 * seen), the colour a bow made for real is cut in. Null when it cannot be drawn.
 */
export function decorationCutout(photo: CanvasImageSource, box: PixelBox): { src: string; hex: string } | null {
  if (box.width < 2 || box.height < 2) return null;
  for (let longest = PHOTO_CROP.badgePx; longest >= 32; longest = Math.round(longest * SHRINK)) {
    const scale = Math.min(1, longest / Math.max(box.width, box.height)) || 1;
    const width = Math.max(2, Math.round(box.width * scale)), height = Math.max(2, Math.round(box.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width; canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) return null;
    context.drawImage(photo, box.x, box.y, box.width, box.height, 0, 0, width, height);
    const picture = context.getImageData(0, 0, width, height), { data } = picture, ground = groundColour(data, width, height);
    if (ground) for (let at = 0; at < data.length; at += 4) {
      const gap = Math.hypot(data[at] - ground[0], data[at + 1] - ground[1], data[at + 2] - ground[2]);
      data[at + 3] = Math.round(255 * Math.min(1, Math.max(0, (gap - CLEAR.below) / (CLEAR.over - CLEAR.below))));
    }
    context.putImageData(picture, 0, 0);
    const src = canvas.toDataURL("image/png");
    if (src.length <= PHOTO_CROP.mostChars) return { src, hex: meanHex(data) };
  }
  return null;
}
