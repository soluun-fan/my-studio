import { calcBodiceBlock } from "@/lib/pattern/calcBodiceBlock";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { garmentProfile } from "./garmentProfile";
import { sleeveDims } from "./sleeveDims";
import { sleeveFrame, type SleeveFrame } from "./sleeveFrame";

/** How each empty sleeve of the drafted garment hangs (right side first, then left), from its cap height. */
export function sleeveHangFrames(spec: GarmentSpec, pattern: DraftedPattern): SleeveFrame[] {
  const profile = garmentProfile(calcBodiceBlock(spec), spec.measurements);
  const dims = sleeveDims(pattern);
  return ([-1, 1] as const).map((side) => sleeveFrame(profile, dims, side));
}
