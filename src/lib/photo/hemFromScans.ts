import type { GarmentKind } from "@/types/pattern";
import type { PhotoPose } from "@/types/photo";

/**
 * Which hem heights (rows down the sampled picture, one per column) to keep: the one followed from the garment's colour
 * (`colourHems`, null for a print) or from the clothes mask (`maskHems`, null without one). Trousers take the mask: nothing but
 * shoes is worn below them, and a fold or a seam's shading can stop the colour high up a leg. Other garments take the colour,
 * as the mask runs on into the trousers or tights under a top or skirt; the mask only for a print, and a top's only when it
 * ends above the knees (else it is the trousers under it). Null when neither can be used.
 */
export function hemFromScans(kind: GarmentKind, colourHems: number[] | null, maskHems: (number | null)[] | null, pose: PhotoPose): number[] | null {
  const masked = maskHems?.every((y): y is number => y !== null) ? maskHems : null;
  if (kind === "pants" && masked) return masked;
  if (colourHems) return colourHems;
  if (!masked) return null;
  const kneeY = (pose.kneeL.y + pose.kneeR.y) / 2;
  return kind === "tee" && masked.some((y) => y >= kneeY) ? null : masked;
}
