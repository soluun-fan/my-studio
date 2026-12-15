import type { PhotoColours } from "@/types/fabric";

/** Rounds of two-colour clustering: a print's two colours settle in a handful. */
const ROUNDS = 8;

const hexOf = ([red, green, blue]: number[]) => `#${[red, green, blue].map((value) => Math.round(value).toString(16).padStart(2, "0")).join("")}`;

/** Each channel's median: the cloth's own colour, which folds' shadows and highlights on either side of it hardly move. */
function medianOf(colours: number[][]): number[] {
  return [0, 1, 2].map((channel) => {
    const values = colours.map((colour) => colour[channel]).sort((a, b) => a - b);
    return values[values.length >> 1] ?? 0;
  });
}

const distance = (a: number[], b: number[]) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;

/**
 * A garment's colours from its pixels (RGBA, inside the garment): the median of all for plain cloth, and for a print the two
 * colours it splits into (k-means from its darkest and lightest tenth), the larger share the ground. Null without opaque pixels.
 */
export function garmentColours(pixels: Uint8ClampedArray): Pick<PhotoColours, "plain" | "ground" | "figure"> | null {
  const colours: number[][] = [];
  for (let i = 0; i + 3 < pixels.length; i += 4) if (pixels[i + 3] >= 128) colours.push([pixels[i], pixels[i + 1], pixels[i + 2]]);
  if (colours.length === 0) return null;
  const byLight = [...colours].sort((a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2]));
  let centres = [byLight[Math.floor(byLight.length * 0.1)], byLight[Math.floor(byLight.length * 0.9)]];
  let groups: number[][][] = [colours, []];
  for (let round = 0; round < ROUNDS; round++) {
    groups = [[], []];
    for (const colour of colours) groups[distance(colour, centres[0]) <= distance(colour, centres[1]) ? 0 : 1].push(colour);
    centres = groups.map((group, k) => (group.length ? medianOf(group) : centres[k]));
  }
  const [ground, figure] = groups[0].length >= groups[1].length ? [0, 1] : [1, 0];
  return { plain: hexOf(medianOf(colours)), ground: hexOf(centres[ground]), figure: hexOf(centres[figure]) };
}
