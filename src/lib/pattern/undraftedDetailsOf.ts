import type { UndraftedDetail } from "@/types/ai";
import type { GarmentKind } from "@/types/pattern";

/** A dress is drafted sleeveless or with set-in sleeves (D-57) and can wear a sash, a tee a collar, a quarter zip, a pocket, rib cuffs and a hood (D-58), a deel its collar, wrapped front, sash and knot buttons (D-74), a vest its sleeveless, buttoned, wrapped энгэр, so none of these is left out of one. */
const DRAFTED_ON: Partial<Record<GarmentKind, readonly UndraftedDetail[]>> = { dress: ["sleeveless", "belt"], tee: ["collar", "zip", "pockets", "cuffs", "hood"], deel: ["belt", "collar", "wrap", "buttons"], jacket: ["collar", "buttons", "zip", "pockets", "hood", "cuffs"], vest: ["sleeveless", "buttons", "asymmetric", "wrap"] };
/** On a jacket (D-60) a hoodie's front pocket is not the chest pocket, and only a bomber's rib cuffs are drafted, not a folded-collared jacket's cloth ones. */
const JACKET_LEFT_OUT = (details: readonly UndraftedDetail[]): UndraftedDetail[] =>
  [...(details.includes("hood") ? ["pockets" as const] : []), ...(details.includes("collar") || details.includes("lapels") ? ["cuffs" as const] : [])];
/** What a hooded tee still leaves out: the hood takes the place of any collar and zip, and a hoodie's front pocket is not the chest pocket. */
const LEFT_OUT_BY_HOOD: readonly UndraftedDetail[] = ["zip", "pockets"];

/** The details a photo showed that the garment it opens as still leaves out; `generated`: those its generated parts draft (`detailsOfParts`). */
export function undraftedDetailsOf(kind: GarmentKind, details: readonly UndraftedDetail[], generated: readonly UndraftedDetail[] = []): UndraftedDetail[] {
  const drafted = DRAFTED_ON[kind] ?? [];
  const leftOut = kind === "jacket" ? JACKET_LEFT_OUT(details) : kind === "tee" && details.includes("hood") ? LEFT_OUT_BY_HOOD : [];
  return details.filter((detail) => !generated.includes(detail) && (!drafted.includes(detail) || leftOut.includes(detail)));
}
