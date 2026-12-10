import { DRAPE_SUBSTEP } from "@/lib/constants";
import type { ClothForm } from "@/types/cloth";
import type { DrapeState } from "@/types/drape";
import { clothPressure } from "./clothPressure";
import { stepDrape } from "./stepDrape";

/** Substeps the body's push is watched over: a tenth of a second, long enough for every resting point on it to be pushed. */
const STEPS = 36;
/** Less push than this (m) over those substeps is a point that only grazed the body. */
const GRAZED = 1e-6;

/**
 * How hard resting cloth presses on the body at each particle (Pa): it is stepped on for a moment while the body's pushes are added
 * up, which says where it touches and which way is out, then put back as it was and read by the membrane law (`clothPressure`). The body's pushes themselves
 * do not add up to the cloth's weight (25% for a tee): tethers and the stretch limit move one end of a pair only.
 */
export function contactPressure(state: DrapeState, form: ClothForm): Float32Array {
  // Watching moves the cloth on a little (satin's last folds most): what was draped is put back, so the garment shown is unchanged.
  const kept = { positions: state.positions.slice(), previous: state.previous.slice(), moved: state.moved.slice(), grip: state.grip.slice(), elapsed: state.elapsed };
  const chatter = { last: state.chatter.last.slice(), drift: state.chatter.drift.slice(), pace: state.chatter.pace.slice() };
  const load = new Float64Array(state.positions.length);
  state.load = load;
  for (let step = 0; step < STEPS; step++) stepDrape(state, form, DRAPE_SUBSTEP);
  state.load = undefined;
  for (const name of ["positions", "previous", "moved", "grip"] as const) state[name].set(kept[name]);
  for (const name of ["last", "drift", "pace"] as const) state.chatter[name].set(chatter[name]);
  state.elapsed = kept.elapsed;
  for (let i = 0; i < load.length; i += 3) if (Math.hypot(load[i], load[i + 1], load[i + 2]) < GRAZED) load.fill(0, i, i + 3);
  return clothPressure(state, load);
}
