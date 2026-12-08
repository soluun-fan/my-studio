import { LONGEST_FORM_CM, VIEWER } from "@/lib/constants";
import type { DressingForm, Mannequin, MannequinRequest } from "@/types/mannequin";
import { cutArm } from "./cutArm";
import { distanceField } from "./distanceField";

/** Cloth hangs from just above the neck point to at least this far below it (m), or to this far below its own hem. */
const ABOVE_NECK = 0.065;
const LOWEST = 0.75;
const BELOW_HEM = 0.06;
const BELOW_FORM = 0.02;

/** The distance fields cloth meets on a mannequin. `relaxed` is the same mannequin with hanging arms: they are taken off there, since crossed ones lie in front of the chest. */
export function dressingForm({ measurements: { length }, mannequin: { kind, display } }: MannequinRequest, mannequin: Mannequin, relaxed: Mannequin): DressingForm {
  // A garment longer than the form passes its bottom edge: it is felt all the way down, or it comes through the cloth.
  const bottomY = mannequin.bottomEnd && length >= LONGEST_FORM_CM ? mannequin.bottomEnd.y - BELOW_FORM : Infinity;
  const lowY = Math.min(bottomY, VIEWER.neckY - Math.max(LOWEST, length / 100 + BELOW_HEM)), highY = VIEWER.neckY + ABOVE_NECK;
  const field = distanceField(mannequin.surface, lowY, highY);
  if (kind === "form" && display === "torso") return { mannequin, field, trunk: field };
  const bare = relaxed.arms.reduce((surface, arm) => cutArm(surface, relaxed.landmarks.armpitY, arm, "armhole"), relaxed.surface);
  return { mannequin, field, trunk: distanceField(bare, lowY, highY) };
}
