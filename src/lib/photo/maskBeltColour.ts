import type { ClothesMask, Pixels, PhotoPose } from "@/types/photo";
import { chestColour } from "./chestColour";
import { clothesPixels } from "./clothesPixels";
import { colourClusters } from "./colourClusters";
import { clothGap } from "./clothGap";
import { rgbHex } from "./rgbHex";
import { torsoFrame } from "./torsoFrame";

/** Where a belt is looked for: this share of the way from the shoulders down to the hip joints (a deel's sash sits low). */
const BAND = { from: 0.4, to: 1.0 };
/** A row is the belt's when this share of its clothes pixels is the belt's colour. */
const ROW_SHARE = 0.5;
/** The belt's height, as a share of shoulders to hip joints: a cord is a few rows, more than this is a panel or a skirt. */
const HEIGHT = { least: 0.025, most: 0.45 };
/** A row with fewer clothes pixels than this (hands, a bag in front) is skipped, not counted against the run. */
const MIN_ROW_PIXELS = 6;

/**
 * The colour of a belt or sash round the waist (`pose` in the photo's pixels), from a clothes mask: rows across the torso, between
 * the hips, where one colour that is not the garment's own (`chestColour`) covers most of the row, in a run as high as a belt.
 * Null when there is none, or the belt is in the garment's own colour (it then takes the garment's colour anyway).
 */
export function maskBeltColour(pixels: Pixels, mask: ClothesMask, pose: PhotoPose): string | null {
  const frame = torsoFrame(pose);
  if (!frame) return null;
  const main = chestColour(pixels, mask, frame);
  if (!main) return null;
  const height = frame.hipY - frame.shoulderY;
  const rows = clothesPixels(pixels, mask, {
    left: frame.middle - frame.halfHips, right: frame.middle + frame.halfHips,
    top: frame.shoulderY + height * BAND.from, bottom: frame.shoulderY + height * BAND.to,
  });
  const colours = rows.flat();
  if (colours.length < 50) return null;
  const { centres, groupOf } = colourClusters(colours, 4);
  const gaps = centres.map((centre) => clothGap(centre, main));
  // Each row: the share of its pixels in each colour group that is not the garment's.
  let at = 0;
  const shares = rows.map((row) => {
    const counts = centres.map(() => 0);
    row.forEach(() => { counts[groupOf[at++]]++; });
    return row.length < MIN_ROW_PIXELS ? null : counts.map((count) => count / row.length);
  });
  // The run of rows most like a belt: long, and plainly another cloth (a fold's shadow is only just another colour).
  let best: { group: number; from: number; to: number } | null = null;
  const weight = (run: { group: number; from: number; to: number }) => (run.to - run.from) * Math.min(3, gaps[run.group]);
  centres.forEach((_, group) => {
    if (gaps[group] <= 1) return;
    let from = -1;
    for (let y = 0; y <= shares.length; y++) {
      const share = shares[y];
      if (share === null && y < shares.length) continue;
      const isIn = y < shares.length && share !== null && share[group] >= ROW_SHARE;
      if (isIn && from < 0) from = y;
      if (!isIn && from >= 0) {
        if (!best || weight({ group, from, to: y }) > weight(best)) best = { group, from, to: y };
        from = -1;
      }
    }
  });
  if (!best) return null;
  const { group, from, to } = best as { group: number; from: number; to: number };
  if (to - from < Math.max(2, HEIGHT.least * height) || to - from > HEIGHT.most * height) return null;
  // The belt's colour: the mean of its colour group's pixels in its rows.
  const offsets = rows.reduce<number[]>((list, row, y) => [...list, (list[y] ?? 0) + row.length], [0]);
  const belt = colours.filter((_, i) => groupOf[i] === group && i >= offsets[from] && i < offsets[to]);
  return rgbHex([0, 1, 2].map((c) => belt.reduce((sum, rgb) => sum + rgb[c], 0) / belt.length));
}
