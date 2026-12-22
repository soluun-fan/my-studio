import { fillTemplate } from "@/lib/i18n/fillTemplate";
import type { Dictionary } from "@/types/i18n";
import type { PatternPiece } from "@/types/pattern";
import { isRibBand } from "./isRibBand";

const cutCountOf = (piece: Pick<PatternPiece, "id" | "cut" | "copies">, labels: Dictionary["pattern"]["cut"]) => {
  if (piece.copies) return fillTemplate(piece.cut === "fold" ? labels.foldMany : labels.many, { n: String(piece.copies) });
  if (piece.cut === "single" && isRibBand(piece)) return labels.rib;
  return labels[piece.cut];
};

/** How a piece is cut, as printed on it: a rib band once from rib, any other piece on the fold, twice mirrored, once, or as often as it says (`copies`, on the fold when it is), and any interfacing cut to its shape (D-95). */
export function cutLabelOf(piece: Pick<PatternPiece, "id" | "cut" | "copies" | "interfacing">, labels: Dictionary["pattern"]["cut"]): string {
  const extra = piece.interfacing ? ` ${fillTemplate(labels.interfacing, { n: String(piece.interfacing) })}` : "";
  return `${cutCountOf(piece, labels)}${extra}`;
}
