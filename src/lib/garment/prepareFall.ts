import { createDrapeState } from "@/lib/drape/createDrapeState";
import type { ClothForm } from "@/types/cloth";
import type { GarmentFabrics } from "@/types/drape";
import type { FabricId, FabricPreset } from "@/types/fabric";
import type { MannequinRequest } from "@/types/mannequin";
import { armLimbs } from "./armLimbs";
import { clothOf } from "./clothOf";
import { garmentFabricsOf } from "./garmentFabricsOf";
import type { layOutGarment } from "./layOutGarment";
import { moveArm } from "./moveArm";
import { pieceContactSlots } from "./pieceContactSlots";
import { pieceFabricSlots } from "./pieceFabricSlots";
import { sleeveSupport } from "./sleeveSupport";

/** How long (simulated s) the dressed arms take to move into their pose. */
const POSING_SECONDS = 0.8;

/**
 * A sewn garment ready to fall: its cloth, and what it meets at each moment. The arms (and a walking body's legs) move into
 * their pose inside it (`armsAt`); after that it meets the mannequin as it stands (`form`).
 */
export function prepareFall({ mannequin, field, trunk, stride, spread, design, cut, worn }: ReturnType<typeof layOutGarment>, loose: Float64Array, wearer: MannequinRequest, fabric: FabricId | FabricPreset | GarmentFabrics) {
  const { main, pieces, contacts } = garmentFabricsOf(fabric);
  const contactLayers = pieceContactSlots(design, cut, contacts);
  const mesh = { ...clothOf(design, cut, loose, true), worn, ...pieceFabricSlots(design, cut, main, pieces), ...(contactLayers ? { contactLayers } : {}) };
  const state = createDrapeState(mesh, main);
  const { kind, display, pose, armPose } = wearer.mannequin;
  const isBareTorso = kind === "form" && display === "torso";
  const limbs = armLimbs(mannequin.arms, design.underarmY, kind === "body" ? "full" : display === "none" ? "shoulders" : display);
  const { floorY } = mannequin;
  const form: ClothForm = { field, limbs, holdsSleeves: isBareTorso, floorY };
  const posing: ClothForm = { field: pose === "relaxed" && !armPose ? field : trunk, limbs, holdsSleeves: true, floorY };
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
  return { mesh, state, form, formAt, armsAt };
}
