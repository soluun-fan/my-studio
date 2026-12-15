import { FABRIC_TUNING_RANGES } from "@/lib/cloth/fabricTuningRanges";
import type { FabricPhysics } from "@/types/fabric";

/** Slider positions run 0…STEPS. */
const STEPS = 1000;

/** How a physical property maps onto its slider: evenly, or on a log scale (`FABRIC_TUNING_RANGES`), rounded to its digits. */
export function tuningScale(key: keyof FabricPhysics) {
  const { min, max, isLog, digits } = FABRIC_TUNING_RANGES[key];
  const round = (value: number) => Number(value.toFixed(digits));
  const share = (value: number) => (isLog ? Math.log(value / min) / Math.log(max / min) : (value - min) / (max - min));
  return {
    steps: STEPS,
    toPosition: (value: number) => Math.round(Math.min(1, Math.max(0, share(value))) * STEPS),
    toValue: (position: number) => round(isLog ? min * (max / min) ** (position / STEPS) : min + (max - min) * (position / STEPS)),
  };
}
