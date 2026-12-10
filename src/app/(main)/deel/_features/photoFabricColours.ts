import type { DeelColours } from "@/types/deelPattern";

type Rgb = [number, number, number];

const SIZE = 72;
const hex = ([r, g, b]: Rgb) => `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;
const distance = (a: Rgb, b: Rgb) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** Hue in degrees and saturation 0–1 of a colour. */
function hueOf([r, g, b]: Rgb): { hue: number; saturation: number } {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max === min) return { hue: 0, saturation: 0 };
  const d = max - min;
  const hue = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { hue: (hue * 60 + 360) % 360, saturation: d / max };
}

/** A few rounds of k-means on the pixels; returns the clusters' centres and sizes, largest first. */
function clusters(pixels: Rgb[], count: number): { centre: Rgb; size: number }[] {
  let centres = Array.from({ length: count }, (_, i) => pixels[Math.floor(((i + 0.5) * pixels.length) / count)]);
  let sizes: number[] = [];
  for (let round = 0; round < 8; round++) {
    const sums = centres.map(() => [0, 0, 0, 0]);
    for (const pixel of pixels) {
      let best = 0;
      centres.forEach((centre, i) => {
        if (distance(pixel, centre) < distance(pixel, centres[best])) best = i;
      });
      sums[best][0] += pixel[0];
      sums[best][1] += pixel[1];
      sums[best][2] += pixel[2];
      sums[best][3] += 1;
    }
    centres = sums.map((sum, i) => (sum[3] ? [sum[0] / sum[3], sum[1] / sum[3], sum[2] / sum[3]] : centres[i]));
    sizes = sums.map((sum) => sum[3]);
  }
  return centres.map((centre, i) => ({ centre, size: sizes[i] })).sort((a, b) => b.size - a.size);
}

/**
 * The deel's main fabric colour and a contrasting trim colour (cuffs, sash), measured from the photo's pixels in the
 * browser, not by the AI: the background (the corners' colour) is dropped, the rest grouped; the trim is a sizeable
 * group of a clearly different hue. Falls back to an undyed linen colour.
 */
export async function photoFabricColours(url: string): Promise<DeelColours> {
  const fallback = { main: "#d8c9a8", accent: null };
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = SIZE;
    canvas.height = SIZE;
    const context = canvas.getContext("2d");
    if (!context) return fallback;
    context.drawImage(image, 0, 0, SIZE, SIZE);
    const data = context.getImageData(0, 0, SIZE, SIZE).data;
    const at = (x: number, y: number): Rgb => {
      const i = (y * SIZE + x) * 4;
      return [data[i], data[i + 1], data[i + 2]];
    };
    const corners = [at(1, 1), at(SIZE - 2, 1), at(1, SIZE - 2), at(SIZE - 2, SIZE - 2)];
    const pixels: Rgb[] = [];
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) if (corners.every((corner) => distance(at(x, y), corner) > 40)) pixels.push(at(x, y));
    if (pixels.length < 50) return fallback;

    const groups = clusters(pixels, 4);
    const main = groups[0];
    const mainHue = hueOf(main.centre);
    const accent = groups.slice(1).find((group) => {
      const { hue, saturation } = hueOf(group.centre);
      const apart = Math.min(Math.abs(hue - mainHue.hue), 360 - Math.abs(hue - mainHue.hue));
      return group.size > pixels.length * 0.03 && saturation > 0.3 && apart > 45;
    });
    return { main: hex(main.centre), accent: accent ? hex(accent.centre) : null };
  } catch {
    return fallback;
  }
}
