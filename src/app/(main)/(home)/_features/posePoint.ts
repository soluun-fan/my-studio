import type { ClothState } from "@/types/clothStory";
import { curlFold } from "./curlFold";

const MM = 0.001;
const fold: [number, number] = [0, 0];

/**
 * Where a point of the cloth sits (metres, cloth space: x to the sleeve, y up, z towards the viewer). `u, v` are
 * pattern mm, `depth` the display body depth there, `lift` an extra offset off the cloth (lines ride just above it).
 * Order: ripple and body depth off the flat sheet, then the shoulder fold (back behind front), then the centre fold
 * (left half behind right): the deel's real folds (docs/drafting/deel.md §2), so the cut quarter and the worn shape
 * are the same cloth.
 */
export function posePoint(u: number, v: number, depth: number, lift: number, state: ClothState, time: number, out: Float32Array, at: number) {
  const wave = state.ripple
    ? state.ripple * (Math.sin(u * 0.0052 + time * 1.1) * Math.sin(v * 0.0034 - time * 0.8) + 0.55 * Math.sin((u * 0.6 + v) * 0.0085 + time * 1.7))
    : 0;
  let z = lift + wave + depth * state.inflate;
  let x = u;
  let y = -v;

  // Shoulder fold: the back (y > 0) turns down behind the front about y = 0.
  curlFold(y, z, state.shoulder, state.shoulderRadius, fold);
  y = fold[0];
  z = fold[1];

  // Centre fold: the left half (x < 0) turns behind the right about x = 0.
  curlFold(-x, z, state.centre, state.centreRadius, fold);
  x = -fold[0];
  z = fold[1];

  out[at] = x * MM;
  out[at + 1] = y * MM;
  out[at + 2] = z * MM;
}
