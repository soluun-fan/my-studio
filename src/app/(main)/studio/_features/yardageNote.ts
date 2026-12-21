import { fillTemplate } from "@/lib/i18n/fillTemplate";
import type { Dictionary } from "@/types/i18n";
import type { YardageEstimate } from "@/types/pattern";

/** The fabric note: width, fold and length, then rib only for the bands the pattern really leaves out of the fabric count. */
export function yardageNote(yardage: YardageEstimate, text: Dictionary["sewing"]): string {
  const fabric = fillTemplate(text.yardage, { width: yardage.fabricWidthCm, fold: text.folds[yardage.layout].note, length: yardage.lengthCm.toFixed(0) });
  const rib = yardage.ribBands.flatMap((band) => (band === "neckband" || band === "waistband" ? [text.ribFor[band]] : []));
  return [fabric, ...rib].join(" ");
}
