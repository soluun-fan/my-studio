import type { Dictionary } from "@/types/i18n";
import type { UndraftedDetail } from "@/types/ai";
import type { PhotoReview } from "@/types/photo";

type ReadName = NonNullable<PhotoReview["leftOut"]>[number];
const LOOKS = { ruffle: "ruffle", tier: "tier", peplum: "peplum", flounce: "flounce", cape_collar: "capeCollar", bell_cuff: "bellCuff", band: "band", patch: "patch",
  frill: "frill", peter_pan_collar: "peterPanCollar", sailor_collar: "sailorCollar", flutter_sleeve: "flutterSleeve", cap_sleeve: "capSleeve",
  binding: "binding", knot_buttons: "knots", bow: "bow", ribbon_tie: "ribbonTie", round_patch: "circle", diamond_patch: "diamond" } as const satisfies Record<ReadName, keyof Dictionary["shaping"]["recipes"]>;
/** Details that say the same as a left-out part, so it is named once. */
const SAME: Partial<Record<ReadName, UndraftedDetail>> = { ruffle: "ruffles", bell_cuff: "cuffs", patch: "pockets" };

/** What the photo showed that this garment was made without, in words: details no engine drafts yet, then parts it has no place for. */
export function photoLeftOut(details: readonly UndraftedDetail[], leftOut: PhotoReview["leftOut"] = [], t: Dictionary): string[] {
  const parts = leftOut.filter((name) => { const same = SAME[name]; return !same || !details.includes(same); });
  return [...details.map((detail) => t.photo.reference.details[detail]), ...parts.map((name) => t.shaping.recipes[LOOKS[name]].toLowerCase())];
}
