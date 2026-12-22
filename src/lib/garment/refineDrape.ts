import { DRAPE_FINE_BEND_PASSES, DRAPE_FINE_GRAIN_PASSES, DRAPE_FINE_SECONDS, DRAPE_PARTICLE_DISTANCE, DRAPE_SECONDS, DRAPE_SUBSTEP } from "@/lib/constants";
import { stepDrape } from "@/lib/drape/stepDrape";
import { untangleAtStart } from "@/lib/drape/untangleAtStart";
import type { GarmentFabrics } from "@/types/drape";
import type { FabricId, FabricPreset } from "@/types/fabric";
import type { MannequinRequest } from "@/types/mannequin";
import { carryOver } from "./carryOver";
import { cutGarment } from "./cutGarment";
import { faceOutward } from "./faceOutward";
import { fineSpacing } from "./fineSpacing";
import { prepareFall } from "./prepareFall";
import type { sewOnMannequin } from "./sewOnMannequin";

/** A garment with generated parts rests this long (s) once cloth is held off cloth, and settles this long at most: a full cuff frees itself late, and stopping then leaves the body mid-spring. */
const PART_REST = { after: 0.35, most: 0.9 };

/**
 * The draped garment cut again finer, from where it hangs, and let settle a little longer: what CLO does when it lowers the particle
 * distance for the final look. Folds then form at the size real cloth makes them; the drape itself was found on the coarse cloth, quickly.
 * A very large garment is cut only as fine as the particle budget allows (`fineSpacing`).
 */
export function refineDrape(
  sewn: ReturnType<typeof sewOnMannequin>, positions: Float64Array, wearer: MannequinRequest, fabric: FabricId | FabricPreset | GarmentFabrics,
  distance = fineSpacing(sewn.cut.looseCount, DRAPE_PARTICLE_DISTANCE), bendPasses = DRAPE_FINE_BEND_PASSES, beat?: () => void,
) {
  const cut = cutGarment(sewn.design, distance, sewn.fineness);
  const loose = new Float64Array(cut.looseCount * 3);
  cut.panels.forEach((panel, k) => carryOver(panel, sewn.cut.panels[k], positions, loose, cut.first[k]));
  // Every piece wound the same way, as the first cut was: a seam between two pieces wound apart reads as folded flat, and the cloth folds it.
  faceOutward(cut, loose, sewn.design.pieces);
  const { state, formAt, mesh } = prepareFall({ ...sewn, cut }, loose, wearer, fabric);
  // The mannequin as the fall left it: on a bare torso the hands that held the sleeves open are gone by then, and must not reappear inside them.
  const form = formAt(DRAPE_SECONDS);
  state.bendPasses = bendPasses;
  state.grainPasses = DRAPE_FINE_GRAIN_PASSES;
  const hasParts = sewn.design.pieces.some(({ part }) => part);
  // Carried over into tight folds, the finer cloth can start through itself: freed first, and held firmly from the start (D-63).
  untangleAtStart(state);
  let until: number = DRAPE_FINE_SECONDS;
  while (state.elapsed < until) {
    beat?.();
    stepDrape(state, form, DRAPE_SUBSTEP);
    if (hasParts && !state.contact.isFirm) until = Math.min(PART_REST.most, Math.max(until, state.elapsed + PART_REST.after));
  }
  return { cut, state, mesh, form };
}
