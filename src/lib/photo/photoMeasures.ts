import type { PhotoMeasures, PhotoPose } from "@/types/photo";
import { hemOnLadder } from "./hemOnLadder";
import { photoLadder } from "./photoLadder";
import { photoQuality } from "./photoQuality";

/** A hem this close (share of the photo's height) to the photo's lower edge may be one the frame cut off. */
const CUT_OFF_SHARE = 0.98;

/**
 * Where the garment's hem lies on the person wearing it: the hem's height in the photo (pixels down; followed from the
 * garment's colour, or the bottom of the AI's box), placed on the ladder of the person's joints; and where its sleeves end
 * on the arms (0 shoulder, 1 elbow, 2 wrist), kept even when the frame cuts the hem off. Nothing, with the reason, when the
 * pose cannot be measured from.
 */
export function photoMeasures(pose: PhotoPose, hemY: number | null, sleeveAt: number | null, photoHeight: number, topY: number | null = null): PhotoMeasures {
  const quality = photoQuality(pose);
  if (quality) return { hem: null, sleeveAt: null, quality };
  if (hemY === null) return { hem: null, sleeveAt, quality: "hem_unseen" };
  if (hemY >= photoHeight * CUT_OFF_SHARE) return { hem: null, sleeveAt, quality: "hem_cut_off" };
  const ladder = photoLadder(pose, photoHeight);
  const hem = ladder && hemOnLadder(ladder, hemY);
  const top = ladder && topY !== null ? hemOnLadder(ladder, topY) : null;
  return { hem, sleeveAt, quality: hem ? null : "hem_unseen", top };
}
