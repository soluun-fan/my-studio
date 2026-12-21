import type { UndraftedDetail } from "@/types/ai";
import type { GarmentKind } from "@/types/pattern";

/** A dress is drafted sleeveless and can wear a sash, a tee a collar, a quarter zip, a pocket and a hood (D-58), so none of these is left out of one. */
const DRAFTED_ON: Partial<Record<GarmentKind, readonly UndraftedDetail[]>> = { dress: ["sleeveless", "belt"], tee: ["collar", "zip", "pockets", "hood"] };

/** The details a photo showed that the garment it opens as still leaves out. */
export function undraftedDetailsOf(kind: GarmentKind, details: readonly UndraftedDetail[]): UndraftedDetail[] {
  const drafted = DRAFTED_ON[kind] ?? [];
  return details.filter((detail) => !drafted.includes(detail));
}
