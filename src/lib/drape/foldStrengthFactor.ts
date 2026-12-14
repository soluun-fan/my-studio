import { FOLD_STRENGTH_MAX_FACTOR } from "@/lib/constants";

/**
 * Hinge stiffness multiplier for a fold strength of 0–100: 1 at 0 (the cloth's own bending pulls it to the angle), rising
 * evenly to `FOLD_STRENGTH_MAX_FACTOR` at 100. Values outside the range are held to it.
 */
export function foldStrengthFactor(strength: number): number {
  const share = Math.min(100, Math.max(0, strength)) / 100;
  return 1 + share * (FOLD_STRENGTH_MAX_FACTOR - 1);
}
