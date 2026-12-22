import type { ClothesMask, Pixels } from "@/types/photo";
import { clothesPixels } from "./clothesPixels";
import { colourClusters } from "./colourClusters";
import type { TorsoFrame } from "./torsoFrame";

/** Where the garment's own colour is taken: this share of the way from the shoulders to the hip joints, above any belt. */
const ROWS = { from: 0.12, to: 0.38 };
/** Fewer clothes pixels than this on the chest say nothing about the garment's colour. */
const MIN_PIXELS = 40;

/**
 * The garment's own colour on the chest (RGB, the largest of a few colour groups of its clothes pixels between the shoulders), the
 * colour a belt or an edging is told apart from. Null when the chest shows too little cloth.
 */
export function chestColour(pixels: Pixels, mask: ClothesMask, frame: TorsoFrame): number[] | null {
  const height = frame.hipY - frame.shoulderY;
  const rows = clothesPixels(pixels, mask, {
    left: frame.middle - frame.halfShoulders * 0.7, right: frame.middle + frame.halfShoulders * 0.7,
    top: frame.shoulderY + height * ROWS.from, bottom: frame.shoulderY + height * ROWS.to,
  });
  const colours = rows.flat();
  if (colours.length < MIN_PIXELS) return null;
  const { centres, sizes } = colourClusters(colours, 3);
  return centres[sizes.indexOf(Math.max(...sizes))];
}
