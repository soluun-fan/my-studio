import type { Chroma, Pixels, ScanRegions, Swatch } from "@/types/photo";
import { chromaAt } from "./chromaAt";

/**
 * Smallest chromaticity gap that is still the garment: shading scales red, green and blue together, so a shadow keeps it; a
 * beige tee and grey skin are 0.02 apart. A garment whose own pixels vary more (a dark or textured cloth) widens it.
 */
const HUE_GAP = 0.012;
/** How far past the garment's own spread (its 80th-percentile gap in the sampled band) a pixel may be and still be the garment. */
const SPREAD_ROOM = 2;
/** A garment whose own spread is wider than this is a print: its pixels cannot be told from what is round it by colour. */
const PRINT_SPREAD = 0.04;

function median(values: number[]): number {
  return values.sort((a, b) => a - b)[Math.floor(values.length / 2)];
}

/**
 * The garment's colour, sampled in `band` (pixels; `photoRegions` puts it where the garment surely is), with the hue tolerance
 * its own pixels need. Null when the band is outside the picture or the garment is a print.
 */
export function garmentSwatch({ data, width, height }: Pixels, { x0, x1, y0, y1 }: ScanRegions["band"]): Swatch | null {
  if (x1 - x0 < 2 || y1 <= y0 || y0 < 0 || y1 >= height) return null;

  const band: number[][] = [[], [], []];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) for (let c = 0; c < 3; c++) band[c].push(data[(y * width + x) * 4 + c]);
  const [red, green, blue] = band.map(median), sum = red + green + blue + 1;
  const reference: Chroma = { red: red / sum, green: green / sum, sum };
  const gaps: number[] = [];
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const pixel = chromaAt(data, (y * width + x) * 4);
      gaps.push(Math.hypot(pixel.red - reference.red, pixel.green - reference.green));
    }
  }
  const spread = gaps.sort((a, b) => a - b)[Math.floor(gaps.length * 0.8)];
  return spread > PRINT_SPREAD ? null : { reference, tolerance: Math.max(HUE_GAP, spread * SPREAD_ROOM) };
}
