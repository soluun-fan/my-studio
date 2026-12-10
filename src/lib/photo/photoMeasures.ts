import type { PhotoMeasures, PhotoPose } from "@/types/photo";
import { hemOnLadder } from "./hemOnLadder";
import { photoLadder } from "./photoLadder";
import { photoQuality } from "./photoQuality";

/** A hem this close (share of the photo's height) to the photo's lower edge may be one the frame cut off. */
const CUT_OFF_SHARE = 0.98;

/**
 * Where the garment's hem lies on the person wearing it: the hem's height in the photo (pixels down; followed from the
 * garment's colour, or the bottom of the AI's box), placed on the ladder of the person's joints. Null hem, with the reason, when the photo cannot say.
 */
export function photoMeasures(pose: PhotoPose, hemY: number, photoHeight: number): PhotoMeasures {
  const quality = photoQuality(pose);
  if (quality) return { hem: null, quality };
  if (hemY >= photoHeight * CUT_OFF_SHARE) return { hem: null, quality: "hem_cut_off" };
  const ladder = photoLadder(pose, photoHeight);
  const hem = ladder && hemOnLadder(ladder, hemY);
  return hem ? { hem, quality: null } : { hem: null, quality: "hem_unseen" };
}
