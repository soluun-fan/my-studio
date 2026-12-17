import type { Dictionary } from "@/types/i18n";
import type { PatternPiece } from "@/types/pattern";
import { isRibBand } from "./isRibBand";

/** How a piece is cut, as printed on it: a rib band once from rib, any other piece on the fold, twice mirrored or once. */
export function cutLabelOf(piece: Pick<PatternPiece, "id" | "cut">, labels: Dictionary["pattern"]["cut"]): string {
  if (piece.cut === "single" && isRibBand(piece)) return labels.rib;
  return labels[piece.cut];
}
