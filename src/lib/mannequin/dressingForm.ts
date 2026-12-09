import { LONGEST_FORM_CM, NECK_TO_WAIST_CM, VIEWER } from "@/lib/constants";
import type { DressingForm, Mannequin, MannequinRequest, Surface } from "@/types/mannequin";
import { cutArm } from "./cutArm";
import { distanceField } from "./distanceField";

/** Cloth hangs from just above the neck point to at least this far below it (m), or to this far below its own hem. */
const ABOVE_NECK = 0.065;
const LOWEST = 0.75;
const BELOW_HEM = 0.06;
const BELOW_FORM = 0.02;
/** Steps a stride is taken in while cloth hangs on the legs: each moves an ankle about 3 cm, less than the room inside a trouser leg. */
const STRIDE_STEPS = 6;

/**
 * The distance fields cloth meets on a mannequin. `relaxed` is the same mannequin with hanging arms and standing legs: the arms are taken
 * off there, since crossed ones lie in front of the chest. A walking body also gets its armless trunk at each step of its stride.
 */
export function dressingForm({ measurements: { length }, mannequin: { kind, display, pose } }: MannequinRequest, mannequin: Mannequin, relaxed: Mannequin): DressingForm {
  // A garment longer than the form passes its bottom edge: it is felt all the way down, or it comes through the cloth.
  const bottomY = mannequin.bottomEnd && length >= LONGEST_FORM_CM ? mannequin.bottomEnd.y - BELOW_FORM : Infinity;
  // Skirts and trousers reach from a waist taken to be NECK_TO_WAIST below the neck: a body whose waist is lower (a tall one) has them lower.
  const lowerWaist = Math.max(0, VIEWER.neckY - mannequin.landmarks.waistY - NECK_TO_WAIST_CM / 100);
  const lowY = Math.min(bottomY, VIEWER.neckY - Math.max(LOWEST, length / 100 + BELOW_HEM) - lowerWaist), highY = VIEWER.neckY + ABOVE_NECK;
  const field = distanceField(mannequin.surface, lowY, highY);
  if (kind === "form" && display === "torso") return { mannequin, field, trunk: field };
  const armless = (surface: Surface) => relaxed.arms.reduce((cut, arm) => cutArm(cut, relaxed.landmarks.armpitY, arm, "armhole"), surface);
  const trunk = distanceField(armless(relaxed.surface), lowY, highY);
  const [from, to] = [relaxed.surface.positions, mannequin.surface.positions];
  if (pose !== "walking" || from.length !== to.length) return { mannequin, field, trunk };
  // The legs stride out under the cloth a step at a time: the same skin, each point a share of the way to where it goes.
  const stride = Array.from({ length: STRIDE_STEPS }, (_, k) => {
    const share = (k + 1) / STRIDE_STEPS;
    return distanceField(armless({ ...relaxed.surface, positions: from.map((value, i) => value + (to[i] - value) * share) }), lowY, highY);
  });
  return { mannequin, field, trunk, stride, standing: relaxed.surface };
}
