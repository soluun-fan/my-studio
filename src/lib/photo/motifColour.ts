import type { ClothesMask, Pixels } from "@/types/photo";
import { clothesPixels } from "./clothesPixels";
import { colourClusters } from "./colourClusters";
import { clothGap } from "./clothGap";
import { rgbHex } from "./rgbHex";

/** Least share of the boxes' clothes a placed ornament's colour covers: a roundel or a border is a good part of where it is looked for. */
const LEAST_SHARE = 0.06;

/**
 * The colour of an ornament placed on the garment (D-77: a roundel, a hem border, sleeve bands) from the clothes pixels in the
 * boxes where it lies: the largest of a few colour groups that is another cloth's than the garment's own (`main`). Null when unsure.
 */
export function motifColour(pixels: Pixels, mask: ClothesMask, boxes: { left: number; top: number; right: number; bottom: number }[], main: readonly number[]): string | null {
  const colours = boxes.flatMap((box) => clothesPixels(pixels, mask, box).flat());
  if (colours.length < 40) return null;
  const { centres, sizes } = colourClusters(colours, 3);
  const found = centres.map((centre, k) => ({ centre, share: sizes[k] / colours.length })).filter(({ centre, share }) => share >= LEAST_SHARE && clothGap(centre, main) > 1);
  found.sort((a, b) => b.share - a.share);
  return found.length ? rgbHex(found[0].centre) : null;
}
