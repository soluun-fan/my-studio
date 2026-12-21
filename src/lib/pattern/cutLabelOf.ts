import { fillTemplate } from "@/lib/i18n/fillTemplate";
import type { Dictionary } from "@/types/i18n";
import type { PatternPiece } from "@/types/pattern";
import { isRibBand } from "./isRibBand";

/** How a piece is cut, as printed on it: a rib band once from rib, any other piece on the fold, twice mirrored, once, or as often as it says (`copies`). */
export function cutLabelOf(piece: Pick<PatternPiece, "id" | "cut" | "copies">, labels: Dictionary["pattern"]["cut"]): string {
  if (piece.copies) return fillTemplate(labels.many, { n: String(piece.copies) });
  if (piece.cut === "single" && isRibBand(piece)) return labels.rib;
  return labels[piece.cut];
}
