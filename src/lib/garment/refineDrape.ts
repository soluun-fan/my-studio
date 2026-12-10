import { DRAPE_FINE_BEND_PASSES, DRAPE_FINE_DISTANCE, DRAPE_FINE_SECONDS, DRAPE_SECONDS, DRAPE_SUBSTEP } from "@/lib/constants";
import { hashTriangles } from "@/lib/drape/hashTriangles";
import { stepDrape } from "@/lib/drape/stepDrape";
import { untangle } from "@/lib/drape/untangle";
import type { FabricId } from "@/types/fabric";
import type { MannequinRequest } from "@/types/mannequin";
import { carryOver } from "./carryOver";
import { cutGarment } from "./cutGarment";
import { faceOutward } from "./faceOutward";
import { prepareFall } from "./prepareFall";
import type { sewOnMannequin } from "./sewOnMannequin";

/** Most rounds spent freeing the finer cloth before it moves; two free a woman's tee at the underarm. */
const UNTANGLE_ROUNDS = 20;

/**
 * The draped garment cut again finer, from where it hangs, and let settle a little longer: what CLO does when it lowers the particle
 * distance for the final look. Folds then form at the size real cloth makes them; the drape itself was found on the coarse cloth, quickly.
 */
export function refineDrape(
  sewn: ReturnType<typeof sewOnMannequin>, positions: Float64Array, wearer: MannequinRequest, fabric: FabricId,
  distance = DRAPE_FINE_DISTANCE, bendPasses = DRAPE_FINE_BEND_PASSES,
) {
  const cut = cutGarment(sewn.design, distance);
  const loose = new Float64Array(cut.looseCount * 3);
  cut.panels.forEach((panel, k) => carryOver(panel, sewn.cut.panels[k], positions, loose, cut.first[k]));
  // Every piece wound the same way, as the first cut was: a seam between two pieces wound apart reads as folded flat, and the cloth folds it.
  faceOutward(cut, loose);
  const { state, formAt, mesh } = prepareFall({ ...sewn, cut }, loose, wearer, fabric);
  // Finer triangles spanned across a tight coarse crease cut through it (8 crossings at a woman's underarm). Cloth that starts
  // tangled never takes up firm (edge on edge) contact, so the whole settle ran without it: free it first, while nothing moves.
  for (let round = 0; round < UNTANGLE_ROUNDS; round++) {
    hashTriangles(state.positions, state.contact.triangles, state.contact);
    untangle(state);
    if (!state.contact.isTangled) break;
  }
  // The mannequin as the fall left it: on a bare torso the hands that held the sleeves open are gone by then, and must not reappear inside them.
  const form = formAt(DRAPE_SECONDS);
  state.bendPasses = bendPasses;
  while (state.elapsed < DRAPE_FINE_SECONDS) stepDrape(state, form, DRAPE_SUBSTEP);
  return { cut, state, mesh, form };
}
