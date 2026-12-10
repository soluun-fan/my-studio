import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { DRAPE_SECONDS } from "@/lib/constants";
import { createDrapeState } from "@/lib/drape/createDrapeState";
import type { ClothForm } from "@/types/cloth";
import type { FabricId } from "@/types/fabric";
import type { MannequinRequest } from "@/types/mannequin";
import { armLimbs } from "./armLimbs";
import { clothOf } from "./clothOf";
import type { layOutGarment } from "./layOutGarment";
import { moveArm } from "./moveArm";
import { sleeveSupport } from "./sleeveSupport";

/** How long (simulated s) the dressed arms take to move into their pose. */
const POSING_SECONDS = 0.8;

/**
 * A sewn garment ready to fall: its cloth, and what it meets at each moment. The arms (and a walking body's legs) move into
 * their pose inside it (`armsAt`); after that it meets the mannequin as it stands (`form`).
 */
export function prepareFall({ mannequin, field, trunk, stride, spread, design, cut, worn }: ReturnType<typeof layOutGarment>, loose: Float64Array, wearer: MannequinRequest, fabric: FabricId) {
  const mesh = { ...clothOf(design, cut, loose, true), worn };
  const state = createDrapeState(mesh, FABRIC_PRESETS[fabric]);
  const { kind, display, pose } = wearer.mannequin;
  const isBareTorso = kind === "form" && display === "torso";
  const limbs = armLimbs(mannequin.arms, design.underarmY, kind === "body" ? "full" : display === "none" ? "shoulders" : display);
  const { floorY } = mannequin;
  const form: ClothForm = { field, limbs, holdsSleeves: isBareTorso, floorY };
  const posing: ClothForm = { field: pose === "relaxed" ? field : trunk, limbs, holdsSleeves: true, floorY };
  const shareAt = (elapsed: number) => { const t = Math.min(1, elapsed / POSING_SECONDS); return t * t * (3 - 2 * t); };
  const armsAt = (elapsed: number) => {
    const share = shareAt(elapsed);
    return share === 1 ? mannequin.arms : mannequin.arms.map((arm, k) => moveArm(spread[k], arm, share));
  };
  const formAt = (elapsed: number): ClothForm => {
    if (elapsed < POSING_SECONDS) posing.limbs = armLimbs(armsAt(elapsed), design.underarmY, "full");
    // A stride is taken with the arms, the legs a step at a time.
    if (elapsed < POSING_SECONDS && stride) posing.field = shareAt(elapsed) === 0 ? trunk : stride[Math.ceil(shareAt(elapsed) * stride.length) - 1];
    else if (isBareTorso) form.limbs = sleeveSupport(limbs, elapsed);
    return elapsed < POSING_SECONDS ? posing : form;
  };
  // Nothing that moves the mannequin may still be under way when the fall ends early: the arms' posing, or the sleeves' support.
  const restsFrom = isBareTorso ? DRAPE_SECONDS : POSING_SECONDS;
  return { mesh, state, form, formAt, armsAt, restsFrom };
}
