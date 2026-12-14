import type { Chroma } from "@/types/photo";

/** The colour of the pixel starting at `at` in RGBA data, as chromaticity and brightness. */
export function chromaAt(data: Uint8ClampedArray, at: number): Chroma {
  const sum = data[at] + data[at + 1] + data[at + 2] + 1;
  return { red: data[at] / sum, green: data[at + 1] / sum, sum };
}
