import type { ClothesMask, Pixels, PhotoPoint, PhotoPose } from "@/types/photo";
import { chestColour } from "./chestColour";
import { clothesPixels } from "./clothesPixels";
import { colourClusters } from "./colourClusters";
import { clothGap } from "./clothGap";
import { rgbHex } from "./rgbHex";
import { torsoFrame } from "./torsoFrame";

/** The collar's box round the neck, in halves of the shoulders' width: across from the middle, above and below the shoulder line. */
const NECK = { across: 0.4, above: 0.5, below: 0.3 };
/** Shares of the collar's and of a sleeve end's clothes an edging covers at least: a line along their edges, not a stray fleck. */
const NECK_SHARE = 0.06, CUFF_SHARE = 0.05;
/** A sleeve end is looked for this far along the forearm (elbow 0, wrist 1) and this near it (halves of the shoulders' width). */
const CUFF = { from: 0.6, to: 1.2, reach: 0.22 };
/** How sure the pose model must be that the elbow and wrist are seen. */
const SEEN = 0.5;

/** A sleeve end's clothes pixels: round the forearm's last stretch (elbow → wrist), where the edging round the cuff is. */
function cuffPixels(pixels: Pixels, mask: ClothesMask, elbow: PhotoPoint, wrist: PhotoPoint, reach: number): number[][] {
  if (elbow.visibility < SEEN || wrist.visibility < SEEN) return [];
  const along = (t: number) => ({ x: elbow.x + (wrist.x - elbow.x) * t, y: elbow.y + (wrist.y - elbow.y) * t });
  const [a, b] = [along(CUFF.from), along(CUFF.to)];
  return clothesPixels(pixels, mask, { left: Math.min(a.x, b.x) - reach, right: Math.max(a.x, b.x) + reach, top: Math.min(a.y, b.y) - reach, bottom: Math.max(a.y, b.y) + reach }).flat();
}

/**
 * The colour of a contrast edging (эмжээр) round a deel's collar and sleeve ends (`pose` in the photo's pixels), from a clothes
 * mask: a colour that is not the garment's own (`chestColour`) on part of the collar, seen again at a sleeve end. A colour at the
 * neck alone (a shirt's collar under it) is not taken. Null when unsure: no colour is better than a wrong one.
 */
export function maskTrimColour(pixels: Pixels, mask: ClothesMask, pose: PhotoPose): string | null {
  const frame = torsoFrame(pose);
  if (!frame) return null;
  const main = chestColour(pixels, mask, frame);
  if (!main) return null;
  const half = frame.halfShoulders;
  const neck = clothesPixels(pixels, mask, {
    left: frame.middle - half * NECK.across, right: frame.middle + half * NECK.across,
    top: frame.shoulderY - half * NECK.above, bottom: frame.shoulderY + half * NECK.below,
  }).flat();
  if (neck.length < 30) return null;
  const cuffs = [cuffPixels(pixels, mask, pose.elbowL, pose.wristL, half * CUFF.reach), cuffPixels(pixels, mask, pose.elbowR, pose.wristR, half * CUFF.reach)];
  const { centres, sizes } = colourClusters(neck, 3);
  const candidates = centres
    .map((centre, k) => ({ centre, share: sizes[k] / neck.length }))
    .filter(({ centre, share }) => share >= NECK_SHARE && share < 0.6 && clothGap(centre, main) > 1)
    .map(({ centre, share }) => {
      const atCuffs = cuffs.map((cuff) => (cuff.length < 20 ? 0 : cuff.filter((rgb) => clothGap(rgb, centre) <= 1 && clothGap(rgb, main) > 1).length / cuff.length));
      return { centre, share, cuff: Math.max(...atCuffs) };
    })
    .filter(({ cuff }) => cuff >= CUFF_SHARE)
    .sort((a, b) => b.share + b.cuff - (a.share + a.cuff));
  return candidates.length ? rgbHex(candidates[0].centre) : null;
}
