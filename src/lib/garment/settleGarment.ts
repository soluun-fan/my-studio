import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { DRAPE_SECONDS, DRAPE_SUBSTEP } from "@/lib/constants";
import { createDrapeState } from "@/lib/drape/createDrapeState";
import { stepDrape } from "@/lib/drape/stepDrape";
import type { ClothForm } from "@/types/cloth";
import type { DrapeRequest } from "@/types/drape";
import { armLimbs } from "./armLimbs";
import { clothOf } from "./clothOf";
import { moveArm } from "./moveArm";
import { sewnGarmentOf } from "./sewnGarmentOf";
import { sleeveSupport } from "./sleeveSupport";
import { wearerOf } from "./wearerOf";

/** How long (simulated s) the dressed arms take to move into their pose. */
const POSING_SECONDS = 0.8;

/**
 * Makes a garment the way it is made on a mannequin: sewn round it with its arms held out (`sewOnMannequin`), then let fall
 * until it rests, the arms moving into their pose inside it. Takes seconds of pure computation; the same request always gives
 * the same cloth.
 */
export function settleGarment({ spec, fabric, mannequin: settings, construction }: DrapeRequest, watch?: (positions: Float64Array, elapsed: number) => void) {
  const wearer = wearerOf(spec, settings);
  const { mannequin, field, trunk, spread, design, cut, arranged, loose } = sewnGarmentOf(spec, wearer, construction);
  const mesh = clothOf(design, cut, loose, true);
  const state = createDrapeState(mesh, FABRIC_PRESETS[fabric]);
  const { kind, display } = wearer.mannequin;
  const isBareTorso = kind === "form" && display === "torso";
  const limbs = armLimbs(mannequin.arms, design.underarmY, kind === "body" ? "full" : display === "none" ? "shoulders" : display);
  const form: ClothForm = { field, limbs, holdsSleeves: isBareTorso };
  const posing: ClothForm = { field: wearer.mannequin.pose === "relaxed" ? field : trunk, limbs, holdsSleeves: true };
  while (state.elapsed < DRAPE_SECONDS) {
    watch?.(state.positions, state.elapsed);
    const isPosing = state.elapsed < POSING_SECONDS, t = state.elapsed / POSING_SECONDS;
    if (isPosing) posing.limbs = armLimbs(mannequin.arms.map((arm, k) => moveArm(spread[k], arm, t * t * (3 - 2 * t))), design.underarmY, "full");
    else if (isBareTorso) form.limbs = sleeveSupport(limbs, state.elapsed);
    stepDrape(state, isPosing ? posing : form, DRAPE_SUBSTEP);
  }
  return { design, cut, arranged, mesh, mannequin, field, form, state, positions: state.positions };
}
