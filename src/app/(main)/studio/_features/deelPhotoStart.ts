import { DEFAULT_SPEC } from "@/lib/constants";
import { figureLadder } from "@/lib/mannequin/figureLadder";
import { deelPhotoLengths } from "@/lib/pattern/deelPhotoLengths";
import type { DeelPhotoStart } from "@/types/deel";
import type { HemPosition } from "@/types/photo";

/**
 * How a deel read from a photo opens: its length and sleeve where the photo showed them, placed on the studio's starting
 * figure (the woman's body), put into the deel's form. Nothing changed if the figure cannot be made.
 */
export function deelPhotoStart(hem: HemPosition | null, sleeveAt: number | null): DeelPhotoStart {
  if (!hem && sleeveAt === null) return {};
  try {
    return deelPhotoLengths(hem, sleeveAt, figureLadder(DEFAULT_SPEC.measurements, "female"));
  } catch {
    return {};
  }
}
