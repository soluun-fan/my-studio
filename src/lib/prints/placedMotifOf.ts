import type { PlacedMotif, PrintPlan } from "@/types/prints";

/** Which placed ornament a design's print plan carries, in the photo reader's words (D-77): the review card's current answer. */
export function placedMotifOf(plan: PrintPlan | undefined): PlacedMotif {
  if (plan?.motif) return plan.motif.at === "centreBack" ? "back_roundel" : "chest_roundel";
  if (plan?.border) return "hem_border";
  if (plan?.sleeveBands) return "sleeve_bands";
  return plan?.badge ? "badge" : "none";
}
