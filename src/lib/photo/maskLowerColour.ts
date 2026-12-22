import type { ClothesMask, Pixels, PhotoPose } from "@/types/photo";
import { clothesPixels } from "./clothesPixels";
import { colourClusters } from "./colourClusters";
import { rgbHex } from "./rgbHex";

/** Rows left out below the top's hem (shoulder-to-hip spans), where its shadow and a tucked-in fold lie. */
const BELOW_HEM = 0.06;
/** How far down the thighs the colour is taken: this share of the way from the hip joints to the knees. */
const DOWN_THIGH = 0.85;
/** Half the strip's width, in the hips' half-widths: both legs, not the hands hanging beside them. */
const HALF = 1.1;
/** Fewer clothes pixels than this say nothing about the garment's colour (bare legs under a short skirt, a photo cut at the waist). */
const MIN_PIXELS = 40;

/**
 * The colour of what is worn below a top (`pose` in the photo's pixels): the largest of a few colour groups of the clothes pixels
 * on the thighs, below the top's hem (`topEndY`, pixels down the photo; the hip joints when unknown). Null when too little cloth
 * shows there.
 */
export function maskLowerColour(pixels: Pixels, mask: ClothesMask, pose: PhotoPose, topEndY: number | null): string | null {
  const shoulderY = (pose.shoulderL.y + pose.shoulderR.y) / 2, hipY = (pose.hipL.y + pose.hipR.y) / 2, torso = hipY - shoulderY;
  if (torso <= 0) return null;
  const kneeY = (pose.kneeL.y + pose.kneeR.y) / 2, thighEnd = kneeY > hipY ? hipY + (kneeY - hipY) * DOWN_THIGH : hipY + torso * 0.7;
  const top = Math.max(hipY, topEndY ?? hipY) + torso * BELOW_HEM;
  if (thighEnd - top < 2) return null;
  const middle = (pose.hipL.x + pose.hipR.x) / 2, half = Math.max(4, Math.abs(pose.hipL.x - pose.hipR.x) / 2, torso * 0.2) * HALF;
  const colours = clothesPixels(pixels, mask, { left: middle - half, right: middle + half, top, bottom: thighEnd }).flat();
  if (colours.length < MIN_PIXELS) return null;
  const { centres, sizes } = colourClusters(colours, 3);
  return rgbHex(centres[sizes.indexOf(Math.max(...sizes))]);
}
