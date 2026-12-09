import type { BodyShape, TargetWeights } from "@/types/body";

const LEVELS = ["min", "average", "max"] as const;

/**
 * MakeHuman's two-part macro scale: 0 … 0.5 blends min → average, 0.5 … 1 average → max. With `extend`, values past 1
 * carry on along the average → max direction (linear extrapolation of the whole-body target, not of one region).
 */
function levelShares(value: number, extend = false): Record<(typeof LEVELS)[number], number> {
  const clamped = Math.max(0, extend ? value : Math.min(1, value));
  if (clamped < 0.5) return { min: 1 - clamped / 0.5, average: clamped / 0.5, max: 0 };
  return { min: 0, average: (1 - clamped) / 0.5, max: (clamped - 0.5) / 0.5 };
}

/**
 * Target weights for a body shape, as MakeHuman mixes them: every muscle × weight combination target gets the product
 * of its two shares (weight may run past 1, for sizes beyond the model's heaviest body); height blends towards the min
 * or max height target; a measurement weight w goes to the "-incr" target when positive and the "-decr" target when
 * negative.
 */
export function shapeWeights(shape: BodyShape): TargetWeights {
  const weights: TargetWeights = {};
  const muscle = levelShares(shape.muscle), weight = levelShares(shape.weight, true);
  for (const m of LEVELS) for (const w of LEVELS) {
    const share = muscle[m] * weight[w];
    if (share > 0) weights[`macro/${m}muscle-${w}weight`] = share;
  }
  const height = levelShares(shape.height);
  weights["height/min"] = height.min;
  weights["height/max"] = height.max;
  for (const [name, value] of Object.entries(shape.measures)) {
    if (value > 0) weights[`${name}-incr`] = value;
    if (value < 0) weights[`${name}-decr`] = -value;
  }
  return weights;
}
