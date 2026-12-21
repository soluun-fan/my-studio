import type { UndraftedDetail } from "@/types/ai";
import type { GarmentKind } from "@/types/pattern";

/** A dress is drafted sleeveless or with set-in sleeves (D-57) and can wear a sash, a tee a collar, a quarter zip, a pocket and rib cuffs, a deel its collar, wrapped front and sash. */
const DRAFTED_ON: Partial<Record<GarmentKind, readonly UndraftedDetail[]>> = { dress: ["sleeveless", "belt"], tee: ["collar", "zip", "pockets", "cuffs"], deel: ["belt", "collar", "wrap"] };

/** The details a photo showed that the garment it opens as still leaves out. */
export function undraftedDetailsOf(kind: GarmentKind, details: readonly UndraftedDetail[]): UndraftedDetail[] {
  const drafted = DRAFTED_ON[kind] ?? [];
  return details.filter((detail) => !drafted.includes(detail));
}
