import type { SewAction, SewPartRig, SewState } from "@/types/sewAlong";
import { sewProgress } from "./sewProgress";
import { smoothStep } from "./smoothStep";

/** How far (rad) the энгэр stands swung out before it is joined. */
const SWUNG = 1.2;
/**
 * A floating part glides in whole over this share of its step, up to `LAST` of its distance off, and only that last bit closes
 * behind the needle: closing a long way point by point would stretch the cloth between closed and open points.
 */
const GLIDE = 0.3, LAST = 0.12, FLAP_LAST = 0.25;

/** How much of a gliding move is still to go (1 … `last`, then held at `last` for the needle to close; 1 before its step). */
function glided(order: SewAction[], state: SewState, action: SewAction, last: number): number {
  const step = order.indexOf(action);
  const glide = step === state.step ? 1 - smoothStep(state.needle / GLIDE) : step > state.step ? 1 : 0;
  return last + (1 - last) * glide;
}

/**
 * Where each point of a part is at one moment of the sew-along, written into `out`: the finished shape, with the энгэр swung out
 * about the centre front, the sides standing open and floating parts held off, each undone as far as its step has got. `forced`:
 * one vertex taken as already sewn in the current step (where the needle is).
 */
export function sewPositions(rig: SewPartRig, order: SewAction[], state: SewState, out: Float32Array, only?: number): Float32Array {
  const { final, open, zip, flap, float } = rig;
  const from = only ?? 0, to = only === undefined ? final.length / 3 : only + 1;
  for (let v = from; v < to; v++) {
    let x = final[v * 3], y = final[v * 3 + 1], z = final[v * 3 + 2];
    if (flap && flap.weight[v] > 0) {
      const angle = SWUNG * flap.weight[v] * (1 - sewProgress(order, state, "enger", zip.enger?.[v] ?? 0)) * glided(order, state, "enger", FLAP_LAST);
      const dz = z - flap.axisZ[v], c = Math.cos(angle), s = Math.sin(angle);
      [x, z] = [x * c + dz * s, flap.axisZ[v] - x * s + dz * c];
    }
    if (open[v] !== 0) z += open[v] * (1 - sewProgress(order, state, "sides", zip.sides?.[v] ?? 0));
    if (float) {
      const left = (1 - sewProgress(order, state, float.action, zip[float.action]?.[v] ?? 0)) * glided(order, state, float.action, LAST);
      x += float.by[0] * left; y += float.by[1] * left; z += float.by[2] * left;
    }
    out[v * 3] = x; out[v * 3 + 1] = y; out[v * 3 + 2] = z;
  }
  return out;
}
