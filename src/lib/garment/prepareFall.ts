import type { ClothForm } from "@/types/cloth";
import type { GarmentFabrics } from "@/types/drape";
import type { FabricId, FabricPreset } from "@/types/fabric";
import type { MannequinRequest } from "@/types/mannequin";
import { armLimbs } from "./armLimbs";
import { clothOf } from "./clothOf";
import { garmentFabricsOf } from "./garmentFabricsOf";
import type { layOutGarment } from "./layOutGarment";
import { moveArm } from "./moveArm";
import { pieceDrapeState } from "./pieceDrapeState";
import { pinnedLooseStart } from "./pinnedLooseStart";
import { pieceSlots } from "./pieceSlots";
import { sleeveSupport } from "./sleeveSupport";

/** How long (simulated s) the dressed arms take to move into their pose. */
const POSING_SECONDS = 0.8;

/**
 * A sewn garment ready to fall: its cloth, and what it meets at each moment. The arms (and a walking or leg-posed body's legs) move into
 * their pose inside it (`armsAt`); after that it meets the mannequin as it stands (`form`). `wornAt`: sleeves worn underneath as the arms move (D-83).
 */
export function prepareFall({ mannequin, field, trunk, stride, spread, pattern, design, cut, worn, wornSkin, arranged }: ReturnType<typeof layOutGarment>, loose: Float64Array, wearer: MannequinRequest, fabric: FabricId | FabricPreset | GarmentFabrics) {
  const { main, pieces, contacts, trims } = garmentFabricsOf(fabric);
  // A piece switched off (D2, CLO's Deactivate) keeps its points but is not cloth while the garment drapes.
  const mesh = { ...clothOf(design, cut, loose, true, (piece) => contacts?.[piece.pieceId]?.state !== "off"), worn, ...pieceSlots(design, cut, main, pieces, contacts) };
  // A pinned piece no seam joins starts where it was laid, not where it slid while the rest was sewn.
  pinnedLooseStart(design, cut, arranged, mesh.positions, contacts);
  const state = pieceDrapeState(mesh, main, design, cut, contacts, undefined, trims, pattern);
  const { kind, display, pose, armPose, legPose } = wearer.mannequin;
  // Legs posed by hand squeeze trousers at the crotch: crossings there are looked for once contact has had its say (E1).
  if (kind === "body" && legPose) state.crossingsAtEnd = true;
  const isBareTorso = kind === "form" && display === "torso";
  const limbs = armLimbs(mannequin.arms, design.underarmY, kind === "body" ? "full" : display === "none" ? "shoulders" : display, design.coversHands);
  const { floorY } = mannequin;
  const friction = wearer.mannequin.friction;
  const form: ClothForm = { field, limbs, holdsSleeves: isBareTorso, floorY, friction };
  const posing: ClothForm = { field: pose === "relaxed" && !armPose && !legPose ? field : trunk, limbs, holdsSleeves: true, floorY, friction };
  const shareAt = (elapsed: number) => { const t = Math.min(1, elapsed / POSING_SECONDS); return t * t * (3 - 2 * t); };
  const armsAt = (elapsed: number) => {
    const share = shareAt(elapsed);
    return share === 1 ? mannequin.arms : mannequin.arms.map((arm, k) => moveArm(spread[k], arm, share));
  };
  const formAt = (elapsed: number): ClothForm => {
    if (elapsed < POSING_SECONDS) posing.limbs = armLimbs(armsAt(elapsed), design.underarmY, "full", design.coversHands);
    // A stride is taken with the arms, the legs a step at a time.
    if (elapsed < POSING_SECONDS && stride) posing.field = shareAt(elapsed) === 0 ? trunk : stride[Math.ceil(shareAt(elapsed) * stride.length) - 1];
    else if (isBareTorso) form.limbs = sleeveSupport(limbs, elapsed);
    return elapsed < POSING_SECONDS ? posing : form;
  };
  // Sleeves worn underneath move with the arms into their pose (D-83): where they are at each moment, until posed.
  const wornAt = wornSkin && ((elapsed: number) => (elapsed < POSING_SECONDS ? wornSkin(armsAt(elapsed)) : null));
  return { mesh, state, form, formAt, armsAt, wornAt };
}
