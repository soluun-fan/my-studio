import type { BodyModel, TargetWeights } from "@/types/body";
import { smoothNipples } from "./smoothNipples";

/** The body's points (metres, x y z) with each named target added at its weight (unknown names are ignored), nipples smoothed away. */
export function composeBody(model: BodyModel, weights: TargetWeights): Float64Array {
  const positions = Float64Array.from(model.base);
  for (const [name, weight] of Object.entries(weights)) {
    const target = model.targets.get(name);
    if (!target || weight === 0) continue;
    const scale = weight * model.deltaUnit;
    const { indices, deltas } = target;
    for (let k = 0; k < indices.length; k++) {
      const i = indices[k] * 3;
      positions[i] += deltas[k * 3] * scale;
      positions[i + 1] += deltas[k * 3 + 1] * scale;
      positions[i + 2] += deltas[k * 3 + 2] * scale;
    }
  }
  smoothNipples(model, positions);
  return positions;
}
