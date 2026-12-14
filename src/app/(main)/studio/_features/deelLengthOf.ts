import type { DeelLengthClass } from "@/types/deelPattern";

/** Deel length (nape to hem) as a share of the wearer's height, by where the hem falls. Ours, from body proportions: a suggestion the wearer can change. */
const SHARE: Record<DeelLengthClass, number> = { ankle: 0.76, mid_calf: 0.66, knee: 0.55, above_knee: 0.47 };

/** The deel length (cm, within the form's 90–160) for a length seen in a photo, on a wearer of this height (cm). */
export function deelLengthOf(length: DeelLengthClass, heightCm: number): number {
  return Math.min(160, Math.max(90, Math.round(SHARE[length] * heightCm)));
}
