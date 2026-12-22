import type { ClothesMask, Pixels, PhotoPose } from "@/types/photo";
import { chestColour } from "./chestColour";
import { clothesPixels } from "./clothesPixels";
import { colourClusters } from "./colourClusters";
import { clothGap } from "./clothGap";
import { rgbHex } from "./rgbHex";
import { torsoFrame } from "./torsoFrame";

/** Where a belt is looked for: this share of the way from the shoulders down to the hip joints (a deel's sash sits low). */
const BAND = { from: 0.4, to: 1.0 };
/** A row is the belt's when this share of its clothes pixels is not the garment's colour. */
const ROW_SHARE = 0.5;
/** The belt's height, as a share of shoulders to hip joints: a cord is a few rows, more than this is a panel or a skirt. */
const HEIGHT = { least: 0.025, most: 0.45 };
/** A row with fewer clothes pixels than this (hands, a bag in front) is skipped, not counted against the run. */
const MIN_ROW_PIXELS = 6;
/** A second colour on the belt (stripes, embroidery) counts when it covers this share of the belt's pixels. */
const ACCENT_SHARE = 0.12;

/** A belt's colours: the one covering most of it, and a second one plainly apart from it (stripes, embroidery), if any. */
export type BeltPalette = { hex: string; accentHex: string | null };

/**
 * The colours of a belt or sash round the waist (`pose` in the photo's pixels), from a clothes mask: rows across the torso, between
 * the hips, where colours that are not the garment's own (`chestColour`) cover most of the row, in a run as high as a belt. The
 * belt's colour is its largest colour group, not the mean of all of it: an embroidered or striped sash averaged to a grey (2026-12-23:
 * a navy sash with light scrolls read slate, a gold and green striped one whitish). Null when there is none, or the belt is in the
 * garment's own colour (it then takes the garment's colour anyway).
 */
export function maskBeltPalette(pixels: Pixels, mask: ClothesMask, pose: PhotoPose): BeltPalette | null {
  const frame = torsoFrame(pose);
  if (!frame) return null;
  const main = chestColour(pixels, mask, frame);
  if (!main) return null;
  const height = frame.hipY - frame.shoulderY;
  const rows = clothesPixels(pixels, mask, {
    left: frame.middle - frame.halfHips, right: frame.middle + frame.halfHips,
    top: frame.shoulderY + height * BAND.from, bottom: frame.shoulderY + height * BAND.to,
  });
  if (rows.flat().length < 50) return null;
  // Each row: the share of its pixels plainly another cloth than the garment (a fold's shadow is only just another colour).
  const isOther = (rgb: number[]) => clothGap(rgb, main) > 1;
  const shares = rows.map((row) => (row.length < MIN_ROW_PIXELS ? null : row.filter(isOther).length / row.length));
  let best: { from: number; to: number } | null = null, from = -1;
  for (let y = 0; y <= shares.length; y++) {
    const share = shares[y];
    if (share === null && y < shares.length) continue;
    const isIn = y < shares.length && share !== null && share >= ROW_SHARE;
    if (isIn && from < 0) from = y;
    if (!isIn && from >= 0) {
      if (!best || y - from > best.to - best.from) best = { from, to: y };
      from = -1;
    }
  }
  if (!best) return null;
  const run = best as { from: number; to: number };
  if (run.to - run.from < Math.max(2, HEIGHT.least * height) || run.to - run.from > HEIGHT.most * height) return null;
  const belt = rows.slice(run.from, run.to).flat().filter(isOther);
  const { centres, sizes } = colourClusters(belt, 3);
  const order = centres.map((_, k) => k).sort((a, b) => sizes[b] - sizes[a]);
  const top = centres[order[0]];
  const accent = order.slice(1).find((k) => sizes[k] >= ACCENT_SHARE * belt.length && clothGap(centres[k], top) > 1);
  return { hex: rgbHex(top), accentHex: accent === undefined ? null : rgbHex(centres[accent]) };
}
