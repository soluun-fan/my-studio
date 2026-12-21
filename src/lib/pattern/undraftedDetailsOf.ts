import type { UndraftedDetail } from "@/types/ai";
import type { GarmentKind } from "@/types/pattern";

/** A dress is drafted sleeveless or with set-in sleeves (D-57) and can wear a sash, a tee a collar, a quarter zip, a pocket and a hood (D-58), a deel its collar, wrapped front and sash, so none of these is left out of one. */
const DRAFTED_ON: Partial<Record<GarmentKind, readonly UndraftedDetail[]>> = { dress: ["sleeveless", "belt"], tee: ["collar", "zip", "pockets", "hood"], deel: ["belt", "collar", "wrap"] };
/** What a hooded tee still leaves out: the hood takes the place of any collar and zip, and a hoodie's front pocket is not the chest pocket. */
const LEFT_OUT_BY_HOOD: readonly UndraftedDetail[] = ["zip", "pockets"];

/** The details a photo showed that the garment it opens as still leaves out. */
export function undraftedDetailsOf(kind: GarmentKind, details: readonly UndraftedDetail[]): UndraftedDetail[] {
  const drafted = DRAFTED_ON[kind] ?? [];
  const isHooded = kind === "tee" && details.includes("hood");
  return details.filter((detail) => !drafted.includes(detail) || (isHooded && LEFT_OUT_BY_HOOD.includes(detail)));
}
