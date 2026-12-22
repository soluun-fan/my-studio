import type { ClothesMask, Pixels, PhotoPoint, PhotoPose } from "@/types/photo";
import { chestColour } from "./chestColour";
import { clothesPixels } from "./clothesPixels";
import { colourClusters } from "./colourClusters";
import { clothGap } from "./clothGap";
import { rgbHex } from "./rgbHex";
import { torsoFrame } from "./torsoFrame";

/** The sleeve end is looked for this far along the forearm (elbow 0, wrist 1) and this near it (halves of the shoulders' width). */
const CUFF = { from: 0.65, to: 1.15, reach: 0.18 };
/** Share of a sleeve end's clothes a cuff covers at least: a band several cm deep, not an edging line (`maskTrimColour`). */
const CUFF_SHARE = 0.25;
/** How sure the pose model must be that the elbow and wrist are seen. */
const SEEN = 0.5;

/** A sleeve end's clothes pixels: round the forearm's last stretch (elbow → wrist and a little past it). */
function endPixels(pixels: Pixels, mask: ClothesMask, elbow: PhotoPoint, wrist: PhotoPoint, reach: number): number[][] {
  if (elbow.visibility < SEEN || wrist.visibility < SEEN) return [];
  const along = (t: number) => ({ x: elbow.x + (wrist.x - elbow.x) * t, y: elbow.y + (wrist.y - elbow.y) * t });
  const [a, b] = [along(CUFF.from), along(CUFF.to)];
  return clothesPixels(pixels, mask, { left: Math.min(a.x, b.x) - reach, right: Math.max(a.x, b.x) + reach, top: Math.min(a.y, b.y) - reach, bottom: Math.max(a.y, b.y) + reach }).flat();
}

/**
 * The colour of a deel's contrast cuff (a turned-back or sewn-on band round the sleeve end), from a clothes mask and the pose: a
 * colour that is not the garment's own (`chestColour`) covering a good share of a sleeve end's clothes, the one seen most at either
 * end. Null when unsure: no colour is better than a wrong one.
 */
export function maskCuffColour(pixels: Pixels, mask: ClothesMask, pose: PhotoPose): string | null {
  const frame = torsoFrame(pose);
  if (!frame) return null;
  const main = chestColour(pixels, mask, frame);
  if (!main) return null;
  const reach = frame.halfShoulders * CUFF.reach;
  const ends = [endPixels(pixels, mask, pose.elbowL, pose.wristL, reach), endPixels(pixels, mask, pose.elbowR, pose.wristR, reach)].filter((end) => end.length >= 30);
  const found = ends.flatMap((end) => {
    const { centres, sizes } = colourClusters(end, 3);
    return centres.map((centre, k) => ({ centre, share: sizes[k] / end.length })).filter(({ centre, share }) => share >= CUFF_SHARE && clothGap(centre, main) > 1);
  });
  found.sort((a, b) => b.share - a.share);
  return found.length ? rgbHex(found[0].centre) : null;
}
