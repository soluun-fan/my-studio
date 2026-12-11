import type { Chroma, Swatch } from "@/types/photo";

/** The garment's colour: close in hue (chromaticity) and within a fold's shadow or a highlight in brightness. */
export function isSwatchColour(pixel: Chroma, { reference, tolerance }: Swatch): boolean {
  const brightness = pixel.sum / reference.sum;
  return Math.hypot(pixel.red - reference.red, pixel.green - reference.green) < tolerance && brightness > 0.4 && brightness < 2;
}
