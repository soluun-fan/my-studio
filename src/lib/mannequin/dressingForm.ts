import { LONGEST_FORM_CM, NECK_TO_WAIST_CM, VIEWER } from "@/lib/constants";
import type { DressingForm, Mannequin, MannequinRequest, Surface } from "@/types/mannequin";
import { cutArm } from "./cutArm";
import { distanceField } from "./distanceField";

/** Cloth hangs from just above the neck point to at least this far below it (m), or to this far below its own hem. */
const ABOVE_NECK = 0.065;
/** A hood (D-58) meets the head as well: the field reaches this far (m) above the mannequin's top. */
const ABOVE_HEAD = 0.05;
const LOWEST = 0.75;
const BELOW_HEM = 0.06;
const BELOW_FORM = 0.02;
/** Steps a stride is taken in while cloth hangs on the legs: each moves an ankle about 3 cm, less than the room inside a trouser leg. */
const STRIDE_STEPS = 6;
/** A leg posed by hand may move further: a step for every `STEP_REACH` (m) its farthest point goes, up to `MOST_STEPS`. */
const STEP_REACH = 0.03;
const MOST_STEPS = 16;

/** The height (m) of a surface's highest point. */
const topOf = ({ positions }: Surface) => { let top = -Infinity; for (let i = 1; i < positions.length; i += 3) top = Math.max(top, positions[i]); return top; };

/** How many steps legs take from `from` to `to`: the farthest any skin point goes, `STEP_REACH` at a time. */
const stepsOf = (from: Float64Array, to: Float64Array) => {
  let farthest = 0;
  for (let i = 0; i < from.length; i += 3) farthest = Math.max(farthest, Math.hypot(to[i] - from[i], to[i + 1] - from[i + 1], to[i + 2] - from[i + 2]));
  return Math.min(MOST_STEPS, Math.max(STRIDE_STEPS, Math.ceil(farthest / STEP_REACH)));
};

/**
 * The distance fields cloth meets on a mannequin. `relaxed` is the same mannequin with hanging arms and standing legs: the arms are taken
 * off there, since crossed ones lie in front of the chest. A walking or leg-posed body also gets its armless trunk at each step of its
 * stride (plan E1: cloth follows posed legs a little at a time, as it does a stride).
 */
export function dressingForm({ measurements: { length }, mannequin: { kind, display, pose, legPose }, hasHood }: MannequinRequest, mannequin: Mannequin, relaxed: Mannequin): DressingForm {
  // A garment longer than the form passes its bottom edge: it is felt all the way down, or it comes through the cloth.
  const bottomY = mannequin.bottomEnd && length >= LONGEST_FORM_CM ? mannequin.bottomEnd.y - BELOW_FORM : Infinity;
  // Skirts and trousers reach from a waist taken to be NECK_TO_WAIST below the neck: a body whose waist is lower (a tall one) has them lower.
  const lowerWaist = Math.max(0, VIEWER.neckY - mannequin.landmarks.waistY - NECK_TO_WAIST_CM / 100);
  const lowY = Math.min(bottomY, VIEWER.neckY - Math.max(LOWEST, length / 100 + BELOW_HEM) - lowerWaist);
  // A whole body has a plain skull for a hood to rest on; a dress form has none, so there a hood falls on the shoulders.
  const highY = hasHood ? Math.max(VIEWER.neckY + ABOVE_NECK, topOf(mannequin.surface) + ABOVE_HEAD) : VIEWER.neckY + ABOVE_NECK;
  const field = distanceField(mannequin.surface, lowY, highY);
  if (kind === "form" && display === "torso") return { mannequin, field, trunk: field };
  const armless = (surface: Surface) => relaxed.arms.reduce((cut, arm) => cutArm(cut, relaxed.landmarks.armpitY, arm, "armhole"), surface);
  const trunk = distanceField(armless(relaxed.surface), lowY, highY);
  const [from, to] = [relaxed.surface.positions, mannequin.surface.positions];
  const movesLegs = pose === "walking" || (kind === "body" && legPose !== undefined);
  if (!movesLegs || from.length !== to.length) return { mannequin, field, trunk };
  // The legs stride out under the cloth a step at a time: the same skin, each point a share of the way to where it goes.
  const steps = legPose ? stepsOf(from, to) : STRIDE_STEPS;
  const stride = Array.from({ length: steps }, (_, k) => {
    const share = (k + 1) / steps;
    return distanceField(armless({ ...relaxed.surface, positions: from.map((value, i) => value + (to[i] - value) * share) }), lowY, highY);
  });
  return { mannequin, field, trunk, stride, standing: relaxed.surface };
}
