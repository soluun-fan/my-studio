import { DRAPE_FINE_BEND_PASSES, DRAPE_FINE_DISTANCE, DRAPE_FINE_GRAIN_PASSES, DRAPE_FINE_SECONDS, DRAPE_SECONDS, DRAPE_SUBSTEP } from "@/lib/constants";
import { stepDrape } from "@/lib/drape/stepDrape";
import type { FabricId } from "@/types/fabric";
import type { DrapeState } from "@/types/drape";
import type { MannequinRequest } from "@/types/mannequin";
import { carryOver } from "./carryOver";
import { cutGarment } from "./cutGarment";
import { faceOutward } from "./faceOutward";
import { prepareFall } from "./prepareFall";
import type { sewOnMannequin } from "./sewOnMannequin";

/**
 * The draped garment cut again finer, from where it hangs, and let settle a little longer: what CLO does when it lowers the particle
 * distance for the final look. Folds then form at the size real cloth makes them; the drape itself was found on the coarse cloth, quickly.
 */
export function refineDrape(
  sewn: ReturnType<typeof sewOnMannequin>, coarse: Pick<DrapeState, "positions" | "previous" | "moved">,
  wearer: MannequinRequest, fabric: FabricId,
  distance = DRAPE_FINE_DISTANCE, bendPasses = DRAPE_FINE_BEND_PASSES,
) {
  const cut = cutGarment(sewn.design, distance);
  const loose = new Float64Array(cut.looseCount * 3);
  const previous = new Float64Array(cut.looseCount * 3), moved = new Float64Array(cut.looseCount * 3);
  cut.panels.forEach((panel, k) => carryOver(
    panel,
    sewn.cut.panels[k],
    [coarse.positions, coarse.previous, coarse.moved],
    [loose, previous, moved],
    cut.first[k],
  ));
  // Every piece wound the same way, as the first cut was: a seam between two pieces wound apart reads as folded flat, and the cloth folds it.
  faceOutward(cut, loose);
  const { state, formAt, mesh } = prepareFall({ ...sewn, cut }, loose, wearer, fabric);
  // The mannequin as the fall left it: on a bare torso the hands that held the sleeves open are gone by then, and must not reappear inside them.
  const form = formAt(DRAPE_SECONDS);
  state.sewingProgress = 1;
  cut.panels.forEach((panel, k) => panel.particleOf.forEach((particle, local) => {
    const source = (cut.first[k] + local) * 3, target = particle * 3;
    state.previous.set(previous.subarray(source, source + 3), target);
    state.moved.set(moved.subarray(source, source + 3), target);
  }));
  state.bendPasses = bendPasses;
  state.grainPasses = DRAPE_FINE_GRAIN_PASSES;
  while (state.elapsed < DRAPE_FINE_SECONDS) stepDrape(state, form, DRAPE_SUBSTEP);
  return { cut, state, mesh, form };
}
